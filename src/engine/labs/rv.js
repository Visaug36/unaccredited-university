// ASM 220 RISC-V lab: a small RV32I (+ M) assembler and simulator that runs in the page.
// Supports the common base instructions, the usual pseudo-instructions, .data/.text with
// .word/.byte/.half/.asciz/.string/.space, labels, and RARS-style ecalls
// (a7 = 1 print int, 4 print string, 11 print char, 10 exit, 93 exit with code).
// cfg = { tasks: [{ title, text, starter, expect: { regs?: {a0: 15}, out?: '15', mem?: [[label|addr, value]] }, hint? }] }
import { esc } from '../../lib/util.js';

export const ABI = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6'];
const REGNUM = Object.fromEntries([...ABI.map((n, i) => [n, i]), ...ABI.map((_, i) => [`x${i}`, i]), ['fp', 8]]);
const TEXT_BASE = 0x00400000;
const DATA_BASE = 0x10010000;
const SP_INIT = 0x7fffeffc;
const GP_INIT = 0x10008000;

class AsmError extends Error { constructor(line, msg) { super(`line ${line}: ${msg}`); this.line = line; } }

const reg = (tok, line) => {
  const r = REGNUM[String(tok).trim().toLowerCase()];
  if (r === undefined) throw new AsmError(line, `"${tok}" is not a register (use x0–x31 or names like t0, a0, sp)`);
  return r;
};
const parseNum = (tok) => {
  const t = String(tok).trim().toLowerCase();
  if (/^'.'$/.test(t)) return t.charCodeAt(1);
  if (/^-?0x[0-9a-f]+$/.test(t)) return parseInt(t, 16);
  if (/^-?0b[01]+$/.test(t)) return (t.startsWith('-') ? -1 : 1) * parseInt(t.replace('-', '').slice(2), 2);
  if (/^-?\d+$/.test(t)) return parseInt(t, 10);
  return null;
};
const unescape = (s) => s.replace(/\\(n|t|0|\\|")/g, (_, c) => ({ n: '\n', t: '\t', 0: '\0', '\\': '\\', '"': '"' }[c]));

// Split "lw t0, 8(sp)" style operands, respecting quotes.
function splitOps(s) {
  const out = []; let cur = ''; let q = false;
  for (const ch of s) {
    if (ch === '"') q = !q;
    if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// Each line becomes one slot here (real assemblers may expand li/la/call into two instructions).

export function assemble(src) {
  const lines = src.split('\n');
  const labels = {};
  const insts = []; // { op, ops, line }
  const data = []; // bytes
  let seg = 'text';
  const pending = []; // data words that reference labels
  // pass 1: layout
  lines.forEach((raw, idx) => {
    const line = idx + 1;
    let s = raw.replace(/(^|[^'"])#.*$/, '$1').trim();
    if (!s) return;
    let m;
    while ((m = s.match(/^([A-Za-z_.$][\w.$]*):\s*(.*)$/))) {
      const name = m[1];
      if (labels[name] !== undefined) throw new AsmError(line, `label "${name}" is defined twice`);
      labels[name] = seg === 'text' ? TEXT_BASE + insts.length * 4 : DATA_BASE + data.length;
      s = m[2].trim();
    }
    if (!s) return;
    if (s.startsWith('.')) {
      const [dir, ...rest] = s.split(/\s+/);
      const arg = rest.join(' ');
      switch (dir) {
        case '.text': seg = 'text'; return;
        case '.data': seg = 'data'; return;
        case '.globl': case '.global': case '.align': case '.section': return;
        case '.word': case '.half': case '.byte': {
          if (seg !== 'data') throw new AsmError(line, `${dir} belongs in .data`);
          const size = dir === '.word' ? 4 : dir === '.half' ? 2 : 1;
          if (size > 1) while (data.length % size) data.push(0);
          splitOps(arg).forEach((v) => {
            let n = parseNum(v);
            if (n === null) { pending.push({ at: data.length, label: v.trim(), line }); n = 0; }
            for (let b = 0; b < size; b++) data.push((n >> (8 * b)) & 0xff);
          });
          return;
        }
        case '.asciz': case '.string': case '.ascii': {
          const mm = arg.match(/^"(.*)"$/);
          if (!mm) throw new AsmError(line, `${dir} needs text in "double quotes"`);
          for (const ch of unescape(mm[1])) data.push(ch.charCodeAt(0) & 0xff);
          if (dir !== '.ascii') data.push(0);
          return;
        }
        case '.space': case '.zero': { const n = parseNum(arg); for (let i = 0; i < n; i++) data.push(0); return; }
        default: throw new AsmError(line, `unknown directive ${dir}`);
      }
    }
    if (seg !== 'text') throw new AsmError(line, 'instructions belong in .text (put .text above them)');
    const sp = s.search(/\s/);
    const op = (sp < 0 ? s : s.slice(0, sp)).toLowerCase();
    const ops = sp < 0 ? [] : splitOps(s.slice(sp + 1));
    insts.push({ op, ops, line });
  });
  pending.forEach(({ at, label, line }) => {
    if (labels[label] === undefined) throw new AsmError(line, `unknown label "${label}"`);
    const v = labels[label];
    for (let b = 0; b < 4; b++) data[at + b] = (v >> (8 * b)) & 0xff;
  });
  // pass 2: decode into simple closures-friendly records
  const prog = [];
  insts.forEach((ins, i) => { prog[i] = decode(ins, labels, TEXT_BASE + i * 4); });
  return { prog, labels, data, lines: insts.map((x) => x.line), size: insts.length };
}

function decode({ op, ops, line }, labels, pc) {
  const need = (k) => { if (ops.length !== k) throw new AsmError(line, `${op} needs ${k} operand${k === 1 ? '' : 's'}, got ${ops.length}`); };
  const imm = (tok, bits, signed = true) => {
    const n = parseNum(tok);
    if (n === null) throw new AsmError(line, `"${tok}" is not a number`);
    const lo = signed ? -(2 ** (bits - 1)) : 0; const hi = signed ? 2 ** (bits - 1) - 1 : 2 ** bits - 1;
    if (n < lo || n > hi) throw new AsmError(line, `${n} does not fit in a ${bits}-bit immediate (${lo} to ${hi}). Use li for big numbers.`);
    return n;
  };
  const target = (tok) => {
    const t = tok.trim();
    if (labels[t] !== undefined) return labels[t];
    const n = parseNum(t);
    if (n !== null) return pc + n;
    throw new AsmError(line, `unknown label "${t}"`);
  };
  const memop = (tok) => {
    const m = tok.replace(/\s+/g, '').match(/^(-?(?:0x[0-9a-f]+|\d+))?\((\w+)\)$/i);
    if (!m) throw new AsmError(line, `"${tok}" should look like 8(sp) or 0(t0)`);
    const off = m[1] ? parseNum(m[1]) : 0;
    if (off < -2048 || off > 2047) throw new AsmError(line, `offset ${off} does not fit in 12 bits`);
    return { off, base: reg(m[2], line) };
  };
  const R = ['add', 'sub', 'and', 'or', 'xor', 'sll', 'srl', 'sra', 'slt', 'sltu', 'mul', 'mulh', 'mulhu', 'div', 'divu', 'rem', 'remu'];
  const I = ['addi', 'andi', 'ori', 'xori', 'slti', 'sltiu'];
  const SH = ['slli', 'srli', 'srai'];
  const L = ['lw', 'lh', 'lhu', 'lb', 'lbu'];
  const S = ['sw', 'sh', 'sb'];
  const B = ['beq', 'bne', 'blt', 'bge', 'bltu', 'bgeu'];
  if (R.includes(op)) { need(3); return { k: 'R', op, rd: reg(ops[0], line), a: reg(ops[1], line), b: reg(ops[2], line), line }; }
  if (I.includes(op)) { need(3); return { k: 'I', op, rd: reg(ops[0], line), a: reg(ops[1], line), imm: imm(ops[2], 12), line }; }
  if (SH.includes(op)) { need(3); return { k: 'I', op, rd: reg(ops[0], line), a: reg(ops[1], line), imm: imm(ops[2], 5, false), line }; }
  if (L.includes(op)) { need(2); return { k: 'L', op, rd: reg(ops[0], line), ...memop(ops[1]), line }; }
  if (S.includes(op)) { need(2); return { k: 'S', op, b: reg(ops[0], line), ...memop(ops[1]), line }; }
  if (B.includes(op)) { need(3); return { k: 'B', op, a: reg(ops[0], line), b: reg(ops[1], line), t: target(ops[2]), line }; }
  switch (op) {
    case 'lui': need(2); return { k: 'U', rd: reg(ops[0], line), v: (imm(ops[1], 20, false) << 12) | 0, line };
    case 'auipc': need(2); return { k: 'U', rd: reg(ops[0], line), v: (pc + (imm(ops[1], 20, false) << 12)) | 0, line };
    case 'jal':
      if (ops.length === 1) return { k: 'J', rd: 1, t: target(ops[0]), line };
      need(2); return { k: 'J', rd: reg(ops[0], line), t: target(ops[1]), line };
    case 'jalr':
      if (ops.length === 1) return { k: 'JR', rd: 1, a: reg(ops[0], line), off: 0, line };
      if (ops.length === 2) { const mo = memop(ops[1]); return { k: 'JR', rd: reg(ops[0], line), a: mo.base, off: mo.off, line }; }
      need(3); return { k: 'JR', rd: reg(ops[0], line), a: reg(ops[1], line), off: imm(ops[2], 12), line };
    case 'ecall': need(0); return { k: 'ECALL', line };
    case 'ebreak': need(0); return { k: 'EXIT', code: 0, line };
    case 'nop': need(0); return { k: 'I', op: 'addi', rd: 0, a: 0, imm: 0, line };
    // ---- pseudo-instructions ----
    case 'li': { need(2); const n = parseNum(ops[1]); if (n === null) throw new AsmError(line, `li needs a number, got "${ops[1]}"`); if (n < -(2 ** 31) || n > 2 ** 32 - 1) throw new AsmError(line, `${n} does not fit in 32 bits`); return { k: 'SET', rd: reg(ops[0], line), v: n | 0, line }; }
    case 'la': { need(2); const t = ops[1].trim(); if (labels[t] === undefined) throw new AsmError(line, `unknown label "${t}"`); return { k: 'SET', rd: reg(ops[0], line), v: labels[t] | 0, line }; }
    case 'mv': need(2); return { k: 'I', op: 'addi', rd: reg(ops[0], line), a: reg(ops[1], line), imm: 0, line };
    case 'not': need(2); return { k: 'I', op: 'xori', rd: reg(ops[0], line), a: reg(ops[1], line), imm: -1, line };
    case 'neg': need(2); return { k: 'R', op: 'sub', rd: reg(ops[0], line), a: 0, b: reg(ops[1], line), line };
    case 'seqz': need(2); return { k: 'I', op: 'sltiu', rd: reg(ops[0], line), a: reg(ops[1], line), imm: 1, line };
    case 'snez': need(2); return { k: 'R', op: 'sltu', rd: reg(ops[0], line), a: 0, b: reg(ops[1], line), line };
    case 'j': need(1); return { k: 'J', rd: 0, t: target(ops[0]), line };
    case 'jr': need(1); return { k: 'JR', rd: 0, a: reg(ops[0], line), off: 0, line };
    case 'ret': need(0); return { k: 'JR', rd: 0, a: 1, off: 0, line };
    case 'call': need(1); return { k: 'J', rd: 1, t: target(ops[0]), line };
    case 'tail': need(1); return { k: 'J', rd: 0, t: target(ops[0]), line };
    case 'beqz': need(2); return { k: 'B', op: 'beq', a: reg(ops[0], line), b: 0, t: target(ops[1]), line };
    case 'bnez': need(2); return { k: 'B', op: 'bne', a: reg(ops[0], line), b: 0, t: target(ops[1]), line };
    case 'bltz': need(2); return { k: 'B', op: 'blt', a: reg(ops[0], line), b: 0, t: target(ops[1]), line };
    case 'bgez': need(2); return { k: 'B', op: 'bge', a: reg(ops[0], line), b: 0, t: target(ops[1]), line };
    case 'blez': need(2); return { k: 'B', op: 'bge', a: 0, b: reg(ops[0], line), t: target(ops[1]), line };
    case 'bgtz': need(2); return { k: 'B', op: 'blt', a: 0, b: reg(ops[0], line), t: target(ops[1]), line };
    case 'bgt': need(3); return { k: 'B', op: 'blt', a: reg(ops[1], line), b: reg(ops[0], line), t: target(ops[2]), line };
    case 'ble': need(3); return { k: 'B', op: 'bge', a: reg(ops[1], line), b: reg(ops[0], line), t: target(ops[2]), line };
    case 'bgtu': need(3); return { k: 'B', op: 'bltu', a: reg(ops[1], line), b: reg(ops[0], line), t: target(ops[2]), line };
    case 'bleu': need(3); return { k: 'B', op: 'bgeu', a: reg(ops[1], line), b: reg(ops[0], line), t: target(ops[2]), line };
    default: throw new AsmError(line, `unknown instruction "${op}"`);
  }
}

export class Machine {
  constructor(asm) {
    this.asm = asm;
    this.x = new Int32Array(32);
    this.x[2] = SP_INIT; this.x[3] = GP_INIT;
    this.mem = new Map();
    asm.data.forEach((b, i) => this.mem.set(DATA_BASE + i, b));
    this.pc = TEXT_BASE; this.out = ''; this.steps = 0; this.halted = false; this.exitCode = 0; this.lastLine = null;
  }
  lb(a) { return this.mem.get(a >>> 0) ?? 0; }
  load(a, n) { a >>>= 0; if (n > 1 && a % n) throw new Error(`misaligned ${n}-byte load at 0x${a.toString(16)}`); let v = 0; for (let i = 0; i < n; i++) v |= this.lb(a + i) << (8 * i); return v; }
  store(a, n, v) { a >>>= 0; if (n > 1 && a % n) throw new Error(`misaligned ${n}-byte store at 0x${a.toString(16)}`); if (a >= TEXT_BASE && a < TEXT_BASE + this.asm.size * 4) throw new Error('tried to write over the program itself'); for (let i = 0; i < n; i++) this.mem.set(a + i, (v >> (8 * i)) & 0xff); }
  set(rd, v) { if (rd !== 0) this.x[rd] = v | 0; }
  step() {
    if (this.halted) return false;
    const i = (this.pc - TEXT_BASE) / 4;
    if (this.pc % 4 || i < 0 || i >= this.asm.size) { this.halted = true; if (i === this.asm.size) return false; throw new Error(`jumped to 0x${(this.pc >>> 0).toString(16)}, which is not in the program`); }
    const ins = this.asm.prog[i];
    this.lastLine = ins.line;
    const x = this.x; let next = this.pc + 4;
    const a = x[ins.a] | 0; const b = x[ins.b] | 0;
    switch (ins.k) {
      case 'R': this.set(ins.rd, alu(ins.op, a, b)); break;
      case 'I': this.set(ins.rd, alu(IMM_OP[ins.op], a, ins.imm, true)); break;
      case 'L': { const ad = (x[ins.base] + ins.off) | 0; const n = { lw: 4, lh: 2, lhu: 2, lb: 1, lbu: 1 }[ins.op]; let v = this.load(ad, n); if (ins.op === 'lb') v = (v << 24) >> 24; if (ins.op === 'lh') v = (v << 16) >> 16; this.set(ins.rd, v); break; }
      case 'S': this.store((x[ins.base] + ins.off) | 0, { sw: 4, sh: 2, sb: 1 }[ins.op], b); break;
      case 'B': if (branch(ins.op, a, b)) next = ins.t; break;
      case 'U': case 'SET': this.set(ins.rd, ins.v); break;
      case 'J': this.set(ins.rd, this.pc + 4); next = ins.t; break;
      case 'JR': { const t = ((x[ins.a] + ins.off) & ~1) | 0; this.set(ins.rd, this.pc + 4); next = t; break; }
      case 'EXIT': this.halted = true; break;
      case 'ECALL': this.ecall(); break;
      default: throw new Error('bad instruction');
    }
    this.pc = next | 0; this.steps++;
    if (!this.halted && (this.pc - TEXT_BASE) / 4 === this.asm.size) this.halted = true; // fell off the end
    return !this.halted;
  }
  ecall() {
    const a7 = this.x[17]; const a0 = this.x[10];
    if (a7 === 1) this.out += String(a0);
    else if (a7 === 11) this.out += String.fromCharCode(a0 & 0xff);
    else if (a7 === 4) { let s = ''; for (let p = a0, k = 0; k < 4096; p++, k++) { const c = this.lb(p); if (!c) break; s += String.fromCharCode(c); } this.out += s; }
    else if (a7 === 34) this.out += `0x${(a0 >>> 0).toString(16).padStart(8, '0')}`;
    else if (a7 === 10) { this.halted = true; this.exitCode = 0; }
    else if (a7 === 93) { this.halted = true; this.exitCode = a0; }
    else throw new Error(`unknown ecall a7 = ${a7} (this simulator knows 1, 4, 11, 34, 10 and 93)`);
  }
  run(max = 100000) { while (!this.halted) { if (this.steps >= max) throw new Error(`stopped after ${max} steps: probably an infinite loop`); this.step(); } }
}

const IMM_OP = { addi: 'add', andi: 'and', ori: 'or', xori: 'xor', slti: 'slt', sltiu: 'sltu', slli: 'sll', srli: 'srl', srai: 'sra' };
function alu(op, a, b, isImm = false) {
  const ua = a >>> 0; const ub = b >>> 0;
  switch (op) {
    case 'add': return (a + b) | 0;
    case 'sub': return (a - b) | 0;
    case 'and': return a & b;
    case 'or': return a | b;
    case 'xor': return a ^ b;
    case 'sll': return a << (b & 31);
    case 'srl': return (ua >>> (b & 31)) | 0;
    case 'sra': return a >> (b & 31);
    case 'slt': return a < b ? 1 : 0;
    case 'sltu': return ua < (isImm ? (b >>> 0) : ub) ? 1 : 0;
    case 'mul': return Math.imul(a, b);
    case 'mulh': return Number((BigInt(a) * BigInt(b)) >> 32n) | 0;
    case 'mulhu': return Number((BigInt(ua) * BigInt(ub)) >> 32n) | 0;
    case 'div': return b === 0 ? -1 : (a === -2147483648 && b === -1 ? a : (a / b) | 0);
    case 'divu': return ub === 0 ? -1 : ((ua / ub) >>> 0) | 0;
    case 'rem': return b === 0 ? a : (a === -2147483648 && b === -1 ? 0 : a % b);
    case 'remu': return ub === 0 ? a : (ua % ub) | 0;
    default: throw new Error(`alu ${op}`);
  }
}
function branch(op, a, b) {
  switch (op) {
    case 'beq': return a === b; case 'bne': return a !== b;
    case 'blt': return a < b; case 'bge': return a >= b;
    case 'bltu': return (a >>> 0) < (b >>> 0); case 'bgeu': return (a >>> 0) >= (b >>> 0);
    default: return false;
  }
}

// Run a whole program and return the final machine, or throw.
export function runProgram(src, max) { const m = new Machine(assemble(src)); m.run(max); return m; }

export function checkTask(t, m) {
  const fails = [];
  const e = t.expect || {};
  Object.entries(e.regs || {}).forEach(([r, v]) => { const got = m.x[REGNUM[r]]; if (got !== (v | 0)) fails.push(`${r} should be ${v}, it is ${got}`); });
  if (e.out !== undefined && m.out !== e.out) fails.push(`output should be "${e.out}", it is "${m.out}"`);
  (e.mem || []).forEach(([where, v, size = 4]) => {
    const ad = typeof where === 'string' ? (([l, o]) => m.asm.labels[l] + (+o || 0))(where.split('+')) : where;
    const got = m.load(ad, size); const want = size === 4 ? v | 0 : v;
    if ((size === 4 ? got | 0 : got) !== want) fails.push(`memory at ${where} should be ${v}, it is ${got}`);
  });
  if (e.maxSteps && m.steps > e.maxSteps) fails.push(`used ${m.steps} steps; the limit is ${e.maxSteps}`);
  return fails;
}

const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;

export function mount(box, cfg, done) {
  const tasks = cfg.tasks;
  const code = tasks.map((t) => t.starter || '');
  const passed = tasks.map(() => false);
  let cur = 0; let m = null; let msg = ''; let msgKind = ''; let showHex = false;
  const draw = () => {
    const t = tasks[cur];
    const regs = m ? Array.from(m.x) : Array(32).fill(0).map((_, i) => (i === 2 ? SP_INIT : i === 3 ? GP_INIT : 0));
    box.innerHTML = `<div class="lab rv"><div class="lab-head">🖥 RISC-V simulator · task ${cur + 1}/${tasks.length}: ${esc(t.title)}</div>
      <p>${esc(t.text)}</p>
      <textarea class="rv-code" spellcheck="false" rows="${Math.min(18, Math.max(8, code[cur].split('\n').length + 2))}" data-code>${esc(code[cur])}</textarea>
      <div class="lab-ctrls"><button class="btn btn-primary" data-run>▶ Run</button><button class="btn" data-step>⏭ Step</button><button class="btn" data-reset>↺ Reset</button>
        <label class="small"><input type="checkbox" data-hex ${showHex ? 'checked' : ''}> hex</label>${t.hint ? '<button class="btn btn-small" data-hint>💡 Hint</button>' : ''}</div>
      ${m ? `<div class="small rv-status">${m.halted ? '■ finished' : `▶ paused at line ${m.lastLine ?? '–'}`} · ${m.steps} steps · pc ${hex(m.pc)}</div>` : ''}
      ${msg ? `<div class="lab-readout ${msgKind}">${esc(msg)}</div>` : ''}
      <div class="rv-out"><div class="small">Console output</div><pre>${esc(m?.out || '')}</pre></div>
      <div class="rv-regs">${regs.map((v, i) => `<div class="rv-reg ${v && i !== 2 && i !== 3 ? 'nz' : ''}"><span>${ABI[i]}</span><b>${showHex ? hex(v) : v}</b></div>`).join('')}</div>
      <div class="lab-nav"><button class="btn" data-prev ${cur === 0 ? 'disabled' : ''}>← Previous</button>
        <span class="small">${passed.filter(Boolean).length}/${tasks.length} tasks solved</span>
        ${cur < tasks.length - 1 ? '<button class="btn" data-next>Next task →</button>' : '<button class="btn btn-primary" data-finish>Submit lab</button>'}</div></div>`;
    const ta = box.querySelector('[data-code]');
    ta.addEventListener('input', () => { code[cur] = ta.value; });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.value = `${ta.value.slice(0, s)}    ${ta.value.slice(ta.selectionEnd)}`; ta.selectionStart = ta.selectionEnd = s + 4; code[cur] = ta.value; } });
    const fresh = () => { m = new Machine(assemble(code[cur])); };
    const finish = () => {
      if (!m.halted) return;
      const fails = checkTask(t, m);
      if (!fails.length) { passed[cur] = true; msg = `✅ Correct! Task solved in ${m.steps} steps.`; msgKind = 'ok'; } else { msg = `Not yet: ${fails.join('; ')}.`; msgKind = ''; }
    };
    box.querySelector('[data-run]').addEventListener('click', () => {
      try { fresh(); m.run(t.maxRun || 100000); msg = ''; finish(); } catch (e) { msg = `⚠ ${e.message}`; msgKind = ''; }
      draw();
    });
    box.querySelector('[data-step]').addEventListener('click', () => {
      try { if (!m || m.halted) fresh(); m.step(); msg = ''; finish(); } catch (e) { msg = `⚠ ${e.message}`; msgKind = ''; }
      draw();
    });
    box.querySelector('[data-reset]').addEventListener('click', () => { m = null; msg = ''; draw(); });
    box.querySelector('[data-hex]').addEventListener('change', (e) => { showHex = e.target.checked; draw(); });
    box.querySelector('[data-hint]')?.addEventListener('click', () => { msg = `💡 ${t.hint}`; msgKind = ''; draw(); });
    box.querySelector('[data-prev]')?.addEventListener('click', () => { cur--; m = null; msg = ''; draw(); });
    box.querySelector('[data-next]')?.addEventListener('click', () => { cur++; m = null; msg = ''; draw(); });
    box.querySelector('[data-finish]')?.addEventListener('click', () => {
      const n = passed.filter(Boolean).length;
      done(Math.round((n * 100) / tasks.length), `Solved ${n}/${tasks.length} RISC-V tasks: ${tasks.map((x, i) => `${x.title} ${passed[i] ? '✓' : '✗'}`).join(', ')}`);
    });
  };
  draw();
}
