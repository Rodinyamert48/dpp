// D++ kodunu tarayıcıda ÇALIŞTIRAN katman.
//
// Önemli tasarım kararı: burada dilin lexer/parser/interpreter mantığını
// TypeScript'te yeniden yazmıyoruz. Bunun yerine repo kökündeki gerçek
// lexer.py / parser.py / interpreter.py dosyalarını (bkz. public/dpp-lang/)
// Pyodide (WASM üzerinde CPython) ile doğrudan çalıştırıyoruz. Böylece
// blueprint editörünün ürettiği çıktı, `python dpp.py dosya.dpp` ile
// birebir aynı davranışı garanti eder — dil iki kere bakım gerektirmez.

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js";
const DPP_SOURCE_FILES = [
  "keywords.py",
  "errors.py",
  "lexer.py",
  "parser.py",
  "interpreter.py",
  "utils.py",
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PyodideInstance = any;

let pyodidePromise: Promise<PyodideInstance> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Pyodide script yüklenemedi: ${src}`));
    document.head.appendChild(script);
  });
}

async function getPyodide(): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadScript(PYODIDE_CDN);
      // @ts-expect-error - global, CDN tarafından enjekte edilir
      const pyodide: PyodideInstance = await window.loadPyodide();

      pyodide.FS.mkdirTree("/dpp_lang");
      for (const file of DPP_SOURCE_FILES) {
        const res = await fetch(`/dpp-lang/${file}`);
        if (!res.ok) throw new Error(`${file} indirilemedi (${res.status})`);
        const text = await res.text();
        pyodide.FS.writeFile(`/dpp_lang/${file}`, text);
      }
      pyodide.runPython(`
import sys
if "/dpp_lang" not in sys.path:
    sys.path.insert(0, "/dpp_lang")
`);
      return pyodide;
    })();
  }
  return pyodidePromise;
}

export interface RunResult {
  ok: boolean;
  lines: string[];
}

/** Verilen .dpp kaynak kodunu gerçek D++ yorumlayıcısıyla çalıştırır. */
export async function runDpp(
  source: string,
  onLine?: (line: string) => void
): Promise<RunResult> {
  const pyodide = await getPyodide();
  const lines: string[] = [];

  pyodide.setStdout({
    batched: (msg: string) => {
      lines.push(msg);
      onLine?.(msg);
    },
  });
  pyodide.setStderr({
    batched: (msg: string) => {
      lines.push(msg);
      onLine?.(msg);
    },
  });

  pyodide.globals.set("__dpp_kaynak", source);

  const code = `
import sys
from lexer import Lexer
from parser import Parser
from interpreter import Interpreter
from errors import DPPHata

__dpp_ok = True
try:
    _tokenler = Lexer(__dpp_kaynak).tokenize()
    _ast = Parser(_tokenler).cozumle()
    Interpreter().calistir(_ast)
except DPPHata as e:
    print(e)
    __dpp_ok = False
except Exception as e:
    print(f"Beklenmeyen hata: {e}")
    __dpp_ok = False
__dpp_ok
`;

  let ok = true;
  try {
    ok = await pyodide.runPythonAsync(code);
  } catch (err) {
    lines.push(`Çalıştırma hatası: ${err instanceof Error ? err.message : String(err)}`);
    ok = false;
  }

  return { ok: Boolean(ok), lines };
}
