// Runs C++ exercises with real g++ through the public Compiler Explorer API (godbolt.org).
// uu.h is inlined in place of #include "uu.h" before sending.
// If the compiler can't be reached, falls back to a static check of the code.

let headerText = null;
async function header() {
  if (headerText === null) headerText = await (await fetch('/files/uu.h')).text();
  return headerText;
}

const COMPILER = 'g132'; // GCC 13.2 on Compiler Explorer
const INCLUDE_RE = /^[ \t]*#[ \t]*include[ \t]*"uu\.h"[ \t]*$/m;

const joinText = (arr) => (Array.isArray(arr) ? arr.map((l) => l.text).join('\n') : String(arr || ''));

export async function runCpp(code) {
  const h = await header();
  const match = code.match(INCLUDE_RE);
  let source = code, includeLine = -1, extra = 0;
  if (match) {
    includeLine = code.slice(0, match.index).split('\n').length; // 1-based
    extra = h.split('\n').length - 1;
    source = code.replace(INCLUDE_RE, h);
  }
  const fixLines = (s) => s.replace(/<source>:(\d+):/g, (_, n) => {
    n = +n;
    if (includeLine < 0 || n < includeLine) return `main.cpp:${n}:`;
    if (n <= includeLine + extra) return `uu.h:${n - includeLine + 1}:`;
    return `main.cpp:${n - extra}:`;
  });

  const res = await fetch(`https://godbolt.org/api/compiler/${COMPILER}/compile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      source,
      lang: 'c++',
      options: {
        userArguments: '-std=c++17 -O0',
        executeParameters: { args: [], stdin: '' },
        compilerOptions: { executorRequest: true },
        filters: { execute: true },
        tools: [],
        libraries: [],
      },
      allowStoreCodeDebug: false,
    }),
  });
  if (!res.ok) throw new Error(`Compiler Explorer answered ${res.status}`);
  const j = await res.json();
  const build = j.buildResult || {};
  const buildErr = fixLines(joinText(build.stderr));
  if (build.code && build.code !== 0) return { ok: false, compiled: false, stdout: '', stderr: buildErr || 'Compilation failed.' };
  return {
    ok: true,
    compiled: true,
    exitCode: j.code,
    stdout: joinText(j.stdout),
    stderr: fixLines(joinText(j.stderr)) || '',
    warnings: buildErr,
  };
}

export const normalize = (s) => String(s).replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();

export function staticCheck(code, checks = []) {
  const missing = checks.filter((c) => !code.includes(c));
  return { pass: missing.length === 0, missing };
}
