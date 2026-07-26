# D++ Blueprint — Görsel Node Editörü

D++ dili için, Unreal Engine'deki Blueprint sistemine benzer, tarayıcıda çalışan
görsel bir programlama editörü. Node'ları sürükleyip birbirine bağlayarak
`.dpp` programı oluşturursunuz; editör bunu gerçek D++ sözdizimine çevirir ve
**gerçek** `interpreter.py` ile (Pyodide üzerinden, tarayıcıda) çalıştırır.

> Bu klasör, ana D++ deposuna eklenen **bağımsız** bir web uygulamasıdır.
> Kök dizindeki `dpp.py`, `lexer.py`, `parser.py`, `interpreter.py`
> dosyalarına hiç dokunulmamıştır.

## Neden dil mantığı iki kere yazılmadı

Blueprint editörünün en kritik tasarım kararı şu: node graph'ı **kendi**
Python yorumlayıcısını taklit eden bir JS motoru değil, gerçek
`lexer.py` / `parser.py` / `interpreter.py` dosyalarını [Pyodide](https://pyodide.org)
(WASM üzerinde CPython) ile tarayıcıda çalıştırır. Bu sayede:

- Blueprint'ten üretilen program, `python dpp.py dosya.dpp` ile **birebir aynı**
  şekilde davranır.
- Dilde yeni bir özellik eklendiğinde (`fonksiyon`, yeni operatör, vb.)
  editörün çalışma zamanı tarafında hiçbir şey bozulmaz — sadece yeni bir
  node tipi ve `lib/codegen.ts`'e bir case eklemek yeterli olur.

`npm run dev` / `npm run build` öncesinde `scripts/sync-lang.js`, kök
dizindeki `.py` dosyalarını `public/dpp-lang/`'e kopyalar (Pyodide bunları
tarayıcıdan `fetch` ile okur). Kaynak-of-truth her zaman kök dizindir.

## Kurulum

```bash
cd web
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` açılır. İlk "Çalıştır"a basışta Pyodide
(~10 MB) CDN'den indirilir; sonraki çalıştırmalar anında olur.

## Mimari

```
web/
├── app/                     # Next.js App Router (tek sayfa)
├── components/
│   ├── canvas/               # React Flow canvas + drag&drop
│   ├── nodes/                 # Her dil özelliği için bir node bileşeni
│   └── panel/                 # Palet, kod paneli, konsol, üst bar
├── lib/
│   ├── graph-types.ts          # Node veri tipleri
│   ├── store.ts                 # Zustand: nodes/edges/output state
│   ├── codegen.ts                # Graph -> .dpp kaynak kodu derleyicisi
│   ├── pyodide-runner.ts          # .dpp kodunu tarayıcıda çalıştırır
│   └── useRunProgram.ts            # "Çalıştır" butonunun iş mantığı
└── scripts/sync-lang.js     # Kök .py dosyalarını public/'a senkronize eder
```

### Yürütme akışı (exec) modeli

Node'lar, Unreal Blueprint'teki gibi beyaz/turuncu "exec" pinleriyle
birbirine bağlanır (veri değil, **sıradaki adım** akışı):

- Basit node'lar (Yazdır, Değişken Tanımla, Değer Ata): tek `in`, tek `out`.
- **Eğer / Değilse**: tek `in`, ayrı `true` / `false` çıkışları. İki dalı da
  aynı sonraki node'a bağlarsanız (o node'un giriş derecesi > 1 olur), akış
  if/else'ten sonra o ortak node'dan devam eder.
- **İken Döngüsü / Dongu**: `in`, gövde için `body`, döngü bittikten sonrası
  için ayrı bir `done` pini.

İçindeki ifadeler (koşul, değer) şu an serbest metin alanları — yani
`sayi > 0` ya da `"Sonuç: " + str(toplam)` gibi D++ ifadelerini doğrudan
yazıyorsunuz. Bu, ilk PR'ı makul bir kapsamda tutmak için bilinçli bir
sınırlama (aşağıya bakın).

## Bilinen sınırlamalar (v1)

- **Fonksiyon (`fonksiyon` / `don`) node'u yok.** Değişken, yazdırma,
  atama, if/else, while, for kapsanıyor.
- **`oku` (girdi) node'u yok.** Pyodide'da ana thread'den bloklayan
  `input()` güvenilir çalışmıyor; bu yüzden MVP'de dışarıda bırakıldı.
- **İfadeler serbest metin.** Ayrı, sürüklenebilir "ifade node'ları"
  (Unreal'daki `+`, `Get Variable` gibi) henüz yok.
- **İç içe dallanmadan hemen sonra birleşme otomatik algılanmıyor.** Bir
  if/else dalı, birleşmeden önce başka bir if/loop içeriyorsa, akış o dalın
  sonunda durur (bkz. `lib/codegen.ts` içindeki `findMergeNode` yorumları).
- Üretilen graph şu an sadece bellekte tutuluyor; kaydet/yükle (JSON export)
  yok.

## Yol Haritası

1. Graph'ı JSON olarak kaydetme/yükleme, `localStorage` yerine dosya
   indirme (Claude.ai artifact ortamında `localStorage` desteklenmiyor,
   bu yüzden gerçek bir dosya indirme/`.dpp` export akışı tercih edilmeli).
2. `fonksiyon` / `don` node'ları — ayrı bir alt-graph (fonksiyon gövdesi)
   gerektirir.
3. Mevcut bir `.dpp` dosyasını içe aktarıp graph'a çevirme (Pyodide üzerinden
   `parser.py` çağrılıp AST JSON olarak alınabilir, sonra AST -> graph
   dönüştürülür).
4. Basit ifade node'ları (aritmetik/karşılaştırma) — tam veri-akışı grafiği.
5. `oku` (girdi) desteği için Pyodide'ın Worker + `Atomics.wait` tabanlı
   senkron stdin mekanizması.

## Katkı

Bu klasör, ana projenin [Katkıda Bulunma](../README.md#katkıda-bulunma)
adımlarına ek olarak şunları izler:

```bash
cd web
npm install
npm run typecheck   # tsc --noEmit
npm run build        # prod build + sync:lang
```
