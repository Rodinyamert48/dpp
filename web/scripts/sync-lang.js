#!/usr/bin/env node
// public/dpp-lang, Pyodide'ın tarayıcıda fetch edebilmesi için repo kökündeki
// .py dosyalarının bir KOPYASINI tutar. Kaynak of truth her zaman kök
// dizindeki dosyalardır — bu script onları senkronize eder.
//
// Kullanım: npm run sync:lang  (predev / prebuild sırasında otomatik çalışır)

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const DEST = path.join(__dirname, "..", "public", "dpp-lang");

const FILES = [
  "keywords.py",
  "errors.py",
  "lexer.py",
  "parser.py",
  "interpreter.py",
  "utils.py",
];

fs.mkdirSync(DEST, { recursive: true });

for (const file of FILES) {
  const src = path.join(ROOT, file);
  const dest = path.join(DEST, file);
  if (!fs.existsSync(src)) {
    console.error(`sync:lang — kaynak bulunamadı: ${src}`);
    process.exitCode = 1;
    continue;
  }
  fs.copyFileSync(src, dest);
}

console.log(`sync:lang — ${FILES.length} dosya public/dpp-lang içine kopyalandı.`);
