// Runs Python exercises with real CPython (Pyodide, WebAssembly) inside a Web Worker,
// so an infinite loop can be stopped by terminating the worker.
const PYODIDE_DIR = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const PYODIDE = `${PYODIDE_DIR}pyodide.mjs`; // Pyodide 314+ needs a module worker
const WORKER_SRC = `
import { loadPyodide } from ${JSON.stringify(PYODIDE)};
let py = null;
const ready = loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_DIR)} }).then((p) => { py = p; postMessage({ ready: true }); }).catch((e) => postMessage({ ready: false, error: String(e && e.message || e) }));
onmessage = async (e) => {
  await ready;
  if (!py) return;
  const out = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  const ns = py.globals.get('dict')();
  try {
    await py.runPythonAsync(e.data.code, { globals: ns });
    postMessage({ id: e.data.id, ok: true, stdout: out.join('\\n') });
  } catch (err) {
    const msg = String(err && err.message || err).trim().split('\\n');
    const at = msg.findIndex((l) => l.includes('File "<exec>"'));
    const short = (at >= 0 ? ['Traceback (most recent call last):', ...msg.slice(at)] : msg.slice(-3)).join('\\n').replace(/"<exec>"/g, '"main.py"');
    postMessage({ id: e.data.id, ok: false, stdout: out.join('\\n'), error: short });
  } finally { ns.destroy(); }
};`;

let worker = null;
let readyP = null;
let seq = 0;

function start() {
  const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
  worker = new Worker(url, { type: 'module' });
  readyP = new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Python took too long to load. Check your connection.')), 90000);
    worker.addEventListener('message', function first(e) {
      if (!('ready' in e.data)) return;
      clearTimeout(t); worker.removeEventListener('message', first);
      e.data.ready ? resolve() : reject(new Error(`Python could not load: ${e.data.error}`));
    });
    worker.addEventListener('error', (e) => { clearTimeout(t); reject(new Error(e.message || 'Python worker failed')); });
  });
}

export const pyLoaded = () => !!worker;

// Returns { ok, stdout, error }. ok === false with error for Python exceptions.
export async function runPy(code, { timeout = 6000, onLoading } = {}) {
  if (!worker) { start(); onLoading?.(); }
  try { await readyP; } catch (e) { worker?.terminate(); worker = null; throw e; }
  const id = ++seq;
  return new Promise((resolve) => {
    const t = setTimeout(() => {
      worker.terminate(); worker = null;
      resolve({ ok: false, stdout: '', error: `Stopped after ${timeout / 1000} seconds: probably an infinite loop (or input(), which these exercises do not use).` });
    }, timeout);
    const onMsg = (e) => { if (e.data.id !== id) return; clearTimeout(t); worker.removeEventListener('message', onMsg); resolve(e.data); };
    worker.addEventListener('message', onMsg);
    worker.postMessage({ id, code });
  });
}
