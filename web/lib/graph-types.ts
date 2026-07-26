// D++ Blueprint — node veri tipleri
//
// MVP kapsamı bilinçli olarak sınırlı: her node'un içindeki ifadeler
// (koşul, değer vb.) serbest metin olarak girilir; bu metin doğrudan
// üretilen .dpp koduna yazılır. Ayrı bir "expression graph" (Unreal'daki
// gibi tek tek matematik node'ları) sonraki bir PR'da eklenebilir —
// bkz. web/README.md "Yol Haritası".

export type DppType = "int" | "float" | "str" | "bool";

export type NodeKind =
  | "start"
  | "say"
  | "varDecl"
  | "assign"
  | "ifElse"
  | "whileLoop"
  | "forLoop";

export interface StartData {
  kind: "start";
  [key: string]: unknown;
}

export interface SayData {
  kind: "say";
  expression: string; // örn: "\"Sonuç: \" + str(toplam)"
  [key: string]: unknown;
}

export interface VarDeclData {
  kind: "varDecl";
  varType: DppType;
  name: string;
  value: string;
  [key: string]: unknown;
}

export interface AssignData {
  kind: "assign";
  name: string;
  value: string;
  [key: string]: unknown;
}

export interface IfElseData {
  kind: "ifElse";
  condition: string;
  [key: string]: unknown;
}

export interface WhileLoopData {
  kind: "whileLoop";
  condition: string;
  [key: string]: unknown;
}

export interface ForLoopData {
  kind: "forLoop";
  varName: string;
  from: string;
  to: string;
  [key: string]: unknown;
}

export type BpNodeData =
  | StartData
  | SayData
  | VarDeclData
  | AssignData
  | IfElseData
  | WhileLoopData
  | ForLoopData;

export const NODE_LABELS: Record<NodeKind, string> = {
  start: "Başlangıç",
  say: "Yazdır (say)",
  varDecl: "Değişken Tanımla",
  assign: "Değer Ata",
  ifElse: "Eğer / Değilse",
  whileLoop: "İken Döngüsü",
  forLoop: "Dongu (for)",
};

export const NODE_COLORS: Record<NodeKind, string> = {
  start: "#8FD9FB",
  say: "#4FC3F7",
  varDecl: "#7FE0B4",
  assign: "#7FE0B4",
  ifElse: "#F2B84B",
  whileLoop: "#F2B84B",
  forLoop: "#F2B84B",
};

export function defaultDataFor(kind: NodeKind): BpNodeData {
  switch (kind) {
    case "start":
      return { kind: "start" };
    case "say":
      return { kind: "say", expression: '"Merhaba Dünya"' };
    case "varDecl":
      return { kind: "varDecl", varType: "int", name: "sayi", value: "0" };
    case "assign":
      return { kind: "assign", name: "sayi", value: "sayi + 1" };
    case "ifElse":
      return { kind: "ifElse", condition: "sayi > 0" };
    case "whileLoop":
      return { kind: "whileLoop", condition: "sayi < 5" };
    case "forLoop":
      return { kind: "forLoop", varName: "i", from: "1", to: "5" };
  }
}
