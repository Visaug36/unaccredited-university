// CS 105 terminal lab: a small, safe, simulated Unix shell with an in-memory filesystem.
// Commands: pwd ls cd mkdir touch cat echo (with > and >>) rm (-r) rmdir mv cp head tail wc grep
// find(-name) clear help history whoami date man, plus ~, .., ., relative/absolute paths and | grep.
// cfg = { user, tasks: [{ title, text, fs?: {path: content|null}, cwd?, check: (sh) => [ok, why], hint }] }
import { esc } from '../../lib/util.js';

export class Shell {
  constructor({ user = 'student', fs = {}, cwd } = {}) {
    this.user = user;
    this.home = `/home/${user}`;
    this.files = new Map(); // path -> string (file) | null (dir)
    this.mk('/'); this.mk('/home'); this.mk(this.home); this.mk('/tmp');
    this.cwd = this.home;
    Object.entries(fs).forEach(([p, v]) => { const abs = this.abs(p); this.parents(abs); if (v === null) this.mk(abs); else this.files.set(abs, v); });
    this.cwd = cwd ? this.abs(cwd) : this.home;
    this.hist = [];
    this.execs = new Set();
    this.depth = 0;
    this.deletedEverything = false;
  }
  mk(p) { this.files.set(p, null); }
  parents(p) { const parts = p.split('/').filter(Boolean); let cur = ''; parts.slice(0, -1).forEach((x) => { cur += `/${x}`; if (!this.files.has(cur)) this.mk(cur); }); }
  abs(p) {
    if (!p) return this.cwd;
    let base = p.startsWith('/') ? [] : (p.startsWith('~') ? this.home : this.cwd).split('/').filter(Boolean);
    if (p.startsWith('~')) p = p.slice(1);
    p.split('/').filter(Boolean).forEach((seg) => { if (seg === '.') return; if (seg === '..') base.pop(); else base.push(seg); });
    return `/${base.join('/')}`;
  }
  isDir(p) { return this.files.has(p) && this.files.get(p) === null; }
  isFile(p) { return this.files.has(p) && this.files.get(p) !== null; }
  kids(p) { const pre = p === '/' ? '/' : `${p}/`; return [...this.files.keys()].filter((k) => k !== p && k.startsWith(pre) && !k.slice(pre.length).includes('/')).map((k) => k.slice(pre.length)).sort(); }
  show(p) { return p.startsWith(this.home) ? `~${p.slice(this.home.length)}` : p; }
  prompt() { return `${this.user}@unaccredited:${this.show(this.cwd)}$`; }
  glob(o) {
    if (!/[*?]/.test(o)) return [o];
    const i = o.lastIndexOf('/');
    const dirPart = i >= 0 ? o.slice(0, i + 1) : '';
    const dir = this.abs(dirPart || '.');
    const re = new RegExp(`^${o.slice(i + 1).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
    const hits = this.isDir(dir) ? this.kids(dir).filter((k) => !k.startsWith('.') && re.test(k)).map((k) => dirPart + k) : [];
    return hits.length ? hits : [o];
  }
  exists(p) { return this.files.has(this.abs(p)); }
  read(p) { return this.files.get(this.abs(p)); }

  run(line) {
    line = line.trim();
    if (!line) return '';
    this.hist.push(line);
    let redirect = null;
    const rd = line.match(/^(.*?)\s*(>>?)\s*([^\s"'>|]+)$/);
    if (rd && !/^echo\b/.test(rd[1]) || rd && /\|/.test(rd[1])) { redirect = { mode: rd[2], path: rd[3] }; line = rd[1]; }
    const [main, pipe] = line.split(/\s*\|\s*/);
    this.piping = pipe !== undefined || !!redirect;
    let out = this.exec(main);
    this.piping = false;
    if (pipe !== undefined) {
      const m = pipe.match(/^grep\s+(-i\s+)?(\S+)$/);
      if (!m) return 'This simulator only supports "| grep word" after a command.';
      const re = m[2].replace(/^["']|["']$/g, '');
      out = out.split('\n').filter((l) => (m[1] ? l.toLowerCase().includes(re.toLowerCase()) : l.includes(re))).join('\n');
    }
    if (redirect) return this.write(redirect, out);
    return out;
  }
  exec(line) {
    let redirect = null;
    const rm = line.match(/^(.*?)\s*(>>?)\s*(\S+)$/);
    if (rm && /^echo\b/.test(rm[1])) { redirect = { mode: rm[2], path: rm[3] }; line = rm[1]; }
    const args = (line.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((a) => a.replace(/^["']|["']$/g, ''));
    const cmd = args.shift();
    const flags = args.filter((a) => a.startsWith('-') && a.length > 1).join('');
    const rawOps = args.filter((a) => !(a.startsWith('-') && a.length > 1));
    const ops = cmd === 'find' || cmd === 'echo' ? rawOps : rawOps.flatMap((o) => this.glob(o));
    let out = '';
    const err = (m) => `${cmd}: ${m}`;
    switch (cmd) {
      case 'pwd': out = this.cwd; break;
      case 'whoami': out = this.user; break;
      case 'date': out = new Date().toString(); break;
      case 'clear': return '\u0000clear';
      case 'history': out = this.hist.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n'); break;
      case 'help': out = 'Commands: pwd ls cd mkdir touch cat echo rm rmdir mv cp head tail wc grep find chmod bash history clear whoami man\nRun a script with ./name.sh (after chmod +x) or bash name.sh.\nUse > to write a file and >> to add to it. Example: echo hi > note.txt'; break;
      case 'man': out = ops[0] ? `${ops[0]}: try "help". (The real man pages are much longer. Press q to quit them.)` : 'What manual page do you want?'; break;
      case 'ls': {
        const t = this.abs(ops[0] || '.');
        if (!this.files.has(t)) return err(`cannot access '${ops[0]}': No such file or directory`);
        if (this.isFile(t)) { out = ops[0]; break; }
        let k = this.kids(t);
        if (!flags.includes('a')) k = k.filter((x) => !x.startsWith('.'));
        out = flags.includes('l') ? k.map((x) => { const p = t === '/' ? `/${x}` : `${t}/${x}`; const d = this.isDir(p); return `${d ? 'drwxr-xr-x' : this.execs.has(p) ? '-rwxr-xr-x' : '-rw-r--r--'} ${this.user} ${String(d ? 4096 : this.files.get(p).length).padStart(5)} ${x}${d ? '/' : ''}`; }).join('\n') : k.map((x) => { const p = t === '/' ? `/${x}` : `${t}/${x}`; return this.isDir(p) ? `${x}/` : x; }).join(this.piping ? '\n' : '  ');
        break;
      }
      case 'cd': {
        const t = this.abs(ops[0] || '~');
        if (!this.files.has(t)) return err(`${ops[0]}: No such file or directory`);
        if (!this.isDir(t)) return err(`${ops[0]}: Not a directory`);
        this.cwd = t; return '';
      }
      case 'mkdir': {
        if (!ops.length) return err('missing operand');
        for (const o of ops) { const t = this.abs(o); if (this.isDir(t) && flags.includes('p')) continue; if (this.files.has(t)) return err(`cannot create directory '${o}': File exists`); const parent = t.slice(0, t.lastIndexOf('/')) || '/'; if (!this.isDir(parent)) { if (flags.includes('p')) this.parents(t); else return err(`cannot create directory '${o}': No such file or directory`); } this.mk(t); }
        return '';
      }
      case 'touch': {
        if (!ops.length) return err('missing file operand');
        for (const o of ops) { const t = this.abs(o); const parent = t.slice(0, t.lastIndexOf('/')) || '/'; if (!this.isDir(parent)) return err(`cannot touch '${o}': No such file or directory`); if (!this.files.has(t)) this.files.set(t, ''); }
        return '';
      }
      case 'cat': {
        if (!ops.length) return err('missing file operand');
        const parts = [];
        for (const o of ops) { const t = this.abs(o); if (this.isDir(t)) return err(`${o}: Is a directory`); if (!this.isFile(t)) return err(`${o}: No such file or directory`); parts.push(this.files.get(t).replace(/\n$/, '')); }
        out = parts.join('\n'); break;
      }
      case 'echo': out = ops.join(' '); break;
      case 'head': case 'tail': case 'wc': {
        const o = ops[ops.length - 1]; const t = this.abs(o);
        if (!this.isFile(t)) return err(`${o || ''}: No such file`);
        const lines = this.files.get(t).replace(/\n$/, '').split('\n');
        const nm = line.match(/-n\s*(\d+)/); const n = nm ? +nm[1] : 10;
        if (cmd === 'head') out = lines.slice(0, n).join('\n');
        else if (cmd === 'tail') out = lines.slice(-n).join('\n');
        else { const txt = this.files.get(t); out = flags.includes('l') ? `${lines.length} ${o}` : `${lines.length} ${txt.split(/\s+/).filter(Boolean).length} ${txt.length} ${o}`; }
        break;
      }
      case 'grep': {
        const [pat, o] = ops; const t = this.abs(o);
        if (!pat || !o) return err('usage: grep word file');
        if (!this.isFile(t)) return err(`${o}: No such file or directory`);
        const ci = flags.includes('i');
        out = this.files.get(t).split('\n').filter((l) => (ci ? l.toLowerCase().includes(pat.toLowerCase()) : l.includes(pat))).join('\n');
        break;
      }
      case 'find': {
        const start = this.abs(ops[0] && !ops[0].startsWith('-') ? ops[0] : '.');
        const nm = line.match(/-name\s+["']?([^"'\s]+)["']?/);
        const re = nm ? new RegExp(`^${nm[1].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`) : null;
        const pre = start === '/' ? '/' : `${start}/`;
        out = [...this.files.keys()].filter((k) => (k === start || k.startsWith(pre)) && (!re || re.test(k.split('/').pop()))).sort().map((k) => (k === start ? '.' : `./${k.slice(pre.length)}`)).join('\n');
        break;
      }
      case 'rm': {
        if (!ops.length) return err('missing operand');
        const r = flags.includes('r') || flags.includes('R');
        for (const o of ops) {
          const t = this.abs(o);
          if ((t === '/' || t === this.home || rawOps.includes('*') || rawOps.some((x) => /^(~|\/)\/?\*?$/.test(x))) && r) { this.deletedEverything = true; return 'rm: TA Fixwell grabbed your hand before you pressed Enter. 🔧 That would have deleted everything in that folder. NEVER run rm -rf on / or ~ (or anything someone in a chat tells you to).'; }
          if (!this.files.has(t)) return err(`cannot remove '${o}': No such file or directory`);
          if (this.isDir(t) && !r) return err(`cannot remove '${o}': Is a directory (use rm -r, carefully)`);
          [...this.files.keys()].filter((k) => k === t || k.startsWith(`${t}/`)).forEach((k) => this.files.delete(k));
          if (this.cwd === t || this.cwd.startsWith(`${t}/`)) this.cwd = t.slice(0, t.lastIndexOf('/')) || '/';
        }
        return '';
      }
      case 'rmdir': { const t = this.abs(ops[0]); if (!this.isDir(t)) return err(`failed to remove '${ops[0]}': No such directory`); if (this.kids(t).length) return err(`failed to remove '${ops[0]}': Directory not empty`); this.files.delete(t); return ''; }
      case 'mv': case 'cp': {
        if (ops.length < 2) return err('missing destination file operand');
        const target = ops[ops.length - 1];
        if (ops.length > 2 && !this.isDir(this.abs(target))) return err(`target '${target}' is not a directory`);
        for (const o of ops.slice(0, -1)) {
        const src = this.abs(o); let dst = this.abs(target);
        if (!this.files.has(src)) return err(`cannot stat '${o}': No such file or directory`);
        if (this.isDir(dst)) dst = `${dst === '/' ? '' : dst}/${src.split('/').pop()}`;
        if (dst === src || dst.startsWith(`${src}/`)) continue;
        const parent = dst.slice(0, dst.lastIndexOf('/')) || '/';
        if (!this.isDir(parent)) return err(`cannot ${cmd === 'mv' ? 'move' : 'copy'} to '${target}': No such file or directory`);
        if (this.isDir(src) && cmd === 'cp' && !flags.includes('r')) return err(`-r not specified; omitting directory '${o}'`);
        const moved = [...this.files.entries()].filter(([k]) => k === src || k.startsWith(`${src}/`));
        if (cmd === 'mv') moved.forEach(([k]) => this.files.delete(k));
        moved.forEach(([k, v]) => this.files.set(dst + k.slice(src.length), v));
        }
        return '';
      }
      case 'sudo': return 'sudo: you do not need admin rights for anything here. (In real life, think twice before every sudo.)';
      case 'chmod': {
        if (ops.length < 2) return err('missing operand (example: chmod +x script.sh)');
        const mode = ops[0];
        for (const o of ops.slice(1)) {
          const t = this.abs(o); if (!this.isFile(t)) return err(`cannot access '${o}': No such file or directory`);
          if (/^[ugoa]*\+x$/.test(mode) || /^[0-7]{3}$/.test(mode) && +mode[0] % 2 === 1) this.execs.add(t);
          else if (/^[ugoa]*-x$/.test(mode) || /^[0-7]{3}$/.test(mode)) this.execs.delete(t);
          else return err(`invalid mode: '${mode}' (this simulator understands +x, -x and numbers like 755)`);
        }
        return '';
      }
      case 'bash': case 'sh': return ops[0] ? this.script(ops[0], false) : `${cmd}: this simulator needs a script file name`;
      default:
        if (cmd && cmd.startsWith('./')) return this.script(cmd, true);
        return `${cmd}: command not found`;
    }
    if (redirect) return this.write(redirect, out);
    return out;
  }
  script(name, needX) {
    const t = this.abs(name);
    if (!this.isFile(t)) return `bash: ${name}: No such file or directory`;
    if (needX && !this.execs.has(t)) return `bash: ${name}: Permission denied (make it executable first: chmod +x ${name.replace(/^\.\//, '')})`;
    if (this.depth > 2) return 'bash: scripts calling scripts too deep, stopping';
    this.depth++;
    const outs = [];
    for (const raw of this.files.get(t).split('\n')) {
      const l = raw.trim(); if (!l || l.startsWith('#')) continue;
      if (/\$/.test(l) && !/^echo\b/.test(l)) { outs.push(`(skipped: this simulator does not do variables: ${l})`); continue; }
      const r = this.exec(l.replace(/\$\(?whoami\)?|\$USER/g, this.user)); if (r) outs.push(r);
    }
    this.depth--;
    return outs.join('\n');
  }
  write(redirect, out) {
    if (/^[a-z]+: /.test(out) && /No such file|not found|Is a directory|missing/.test(out)) return out;
    const t = this.abs(redirect.path); const parent = t.slice(0, t.lastIndexOf('/')) || '/';
    if (!this.isDir(parent)) return `bash: ${redirect.path}: No such file or directory`;
    if (this.isDir(t)) return `bash: ${redirect.path}: Is a directory`;
    const prev = redirect.mode === '>>' && this.isFile(t) ? this.files.get(t) : '';
    this.files.set(t, `${prev}${out}${out && !out.endsWith('\n') ? '\n' : ''}`);
    return '';
  }
}

export function mount(box, cfg, done) {
  const tasks = cfg.tasks;
  const passed = tasks.map(() => false);
  let cur = 0; let sh; let log = [];
  const fresh = () => { const t = tasks[cur]; sh = new Shell({ user: cfg.user || 'student', fs: t.fs || cfg.fs || {}, cwd: t.cwd || cfg.cwd }); log = []; };
  fresh();
  const draw = () => {
    const t = tasks[cur];
    const [ok, why] = t.check(sh);
    if (ok) passed[cur] = true;
    box.innerHTML = `<div class="lab termlab"><div class="lab-head">⌨ Terminal · task ${cur + 1}/${tasks.length}: ${esc(t.title)}</div>
      <p>${esc(t.text)}</p>
      <div class="term" data-term>${log.map((l) => `<div>${esc(l)}</div>`).join('')}<div class="term-in"><span class="term-p">${esc(sh.prompt())}</span><input data-in autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command"></div></div>
      <div class="lab-readout ${ok ? 'ok' : ''}">${ok ? '✅ Task done!' : esc(why || 'Not done yet.')}</div>
      <div class="lab-ctrls">${t.hint ? '<button class="btn btn-small" data-hint>💡 Hint</button>' : ''}<button class="btn btn-small" data-reset>↺ Reset this task</button></div>
      <div class="lab-nav"><button class="btn" data-prev ${cur === 0 ? 'disabled' : ''}>← Previous</button><span class="small">${passed.filter(Boolean).length}/${tasks.length} tasks solved</span>
      ${cur < tasks.length - 1 ? '<button class="btn" data-next>Next task →</button>' : '<button class="btn btn-primary" data-finish>Submit lab</button>'}</div></div>`;
    const inp = box.querySelector('[data-in]');
    const term = box.querySelector('[data-term]');
    term.scrollTop = term.scrollHeight;
    let hi = sh.hist.length;
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); hi = Math.max(0, hi - 1); inp.value = sh.hist[hi] || ''; return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(sh.hist.length, hi + 1); inp.value = sh.hist[hi] || ''; return; }
      if (e.key !== 'Enter') return;
      const line = inp.value;
      const p = sh.prompt();
      const res = sh.run(line);
      if (res === '\u0000clear') log = []; else { log.push(`${p} ${line}`); if (res) log.push(...res.split('\n')); }
      if (log.length > 200) log = log.slice(-200);
      draw();
      box.querySelector('[data-in]')?.focus();
    });
    term.addEventListener('click', () => inp.focus());
    box.querySelector('[data-hint]')?.addEventListener('click', () => { log.push(`💡 ${t.hint}`); draw(); });
    box.querySelector('[data-reset]').addEventListener('click', () => { fresh(); draw(); });
    box.querySelector('[data-prev]')?.addEventListener('click', () => { cur--; fresh(); draw(); });
    box.querySelector('[data-next]')?.addEventListener('click', () => { cur++; fresh(); draw(); });
    box.querySelector('[data-finish]')?.addEventListener('click', () => {
      const n = passed.filter(Boolean).length;
      done(Math.round((n * 100) / tasks.length), `Solved ${n}/${tasks.length} terminal tasks: ${tasks.map((x, i) => `${x.title} ${passed[i] ? '✓' : '✗'}`).join(', ')}`);
    });
  };
  draw();
}
