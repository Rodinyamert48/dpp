import type { Edge } from "@xyflow/react";
import type { BpNode } from "./store";
import type {
  AssignData,
  ForLoopData,
  IfElseData,
  SayData,
  VarDeclData,
  WhileLoopData,
} from "./graph-types";

/**
 * Blueprint -> .dpp derleyicisi.
 *
 * Yürütme akışı (exec) kabloları, node'ları Unreal Blueprint mantığıyla
 * birbirine bağlar:
 *   - Basit node'lar (say / varDecl / assign): tek "in", tek "out" pini.
 *   - ifElse: tek "in", ayrı "true" ve "false" pinleri. İki dal da aynı
 *     hedef node'a bağlanırsa (o node'un giriş derecesi > 1 olur), akış
 *     if/else bloğundan sonra o ortak node'dan devam eder — tıpkı
 *     Unreal'da iki dalı aynı node'a bağlayıp "birleştirme" yapmak gibi.
 *   - whileLoop / forLoop: "in", döngü gövdesi için "body", döngü bittikten
 *     sonrası için "done" pini.
 *
 * Bilinen sınırlamalar (v1 — bkz. web/README.md "Yol Haritası"):
 *   - Bir dal, birleşmeden önce başka bir kontrol bloğu (iç içe if/loop)
 *     içeriyorsa otomatik birleştirme algılanmaz; akış o dalın sonunda durur.
 *   - Fonksiyon (fonksiyon/don) node'ları henüz yok.
 */

export class CodegenError extends Error {}

const INDENT = "    ";

interface Ctx {
  byId: Map<string, BpNode>;
  edgesBySourceHandle: Map<string, string>; // `${nodeId}:${handle}` -> targetNodeId
  inDegree: Map<string, number>; // nodeId -> kaç kablo "in" pinine bağlı
}

function buildContext(nodes: BpNode[], edges: Edge[]): Ctx {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edgesBySourceHandle = new Map<string, string>();
  const inDegree = new Map<string, number>();

  for (const e of edges) {
    const key = `${e.source}:${e.sourceHandle ?? "out"}`;
    if (!edgesBySourceHandle.has(key)) {
      edgesBySourceHandle.set(key, e.target);
    }
    if ((e.targetHandle ?? "in") === "in") {
      inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
    }
  }

  return { byId, edgesBySourceHandle, inDegree };
}

function nextFrom(ctx: Ctx, nodeId: string, handle: string): string | null {
  return ctx.edgesBySourceHandle.get(`${nodeId}:${handle}`) ?? null;
}

/** aStart / bStart dallarının, basit (bloksuz) node'lar üzerinden ilk kez
 * ortaklaştığı node'u bulur; bulunamazsa null döner. */
function findMergeNode(ctx: Ctx, aStart: string | null, bStart: string | null): string | null {
  const firstMultiIndegree = (startId: string | null): string | null => {
    let cur = startId;
    const visited = new Set<string>();
    while (cur) {
      if (visited.has(cur)) return null;
      visited.add(cur);
      if ((ctx.inDegree.get(cur) ?? 0) > 1) return cur;
      const node = ctx.byId.get(cur);
      if (!node) return null;
      if (node.type === "say" || node.type === "varDecl" || node.type === "assign") {
        cur = nextFrom(ctx, cur, "out");
      } else {
        return null; // iç içe kontrol bloğu — v1 sınırlaması
      }
    }
    return null;
  };

  const a = aStart ? firstMultiIndegree(aStart) : null;
  const b = bStart ? firstMultiIndegree(bStart) : null;
  return a && a === b ? a : null;
}

function exprOrPlaceholder(value: string, fieldLabel: string, nodeLabel: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new CodegenError(`${nodeLabel} node'unda "${fieldLabel}" alanı boş bırakılamaz.`);
  }
  return trimmed;
}

function genChain(
  ctx: Ctx,
  startId: string | null,
  stopId: string | null,
  indent: number,
  lines: string[]
): void {
  let cur = startId;
  const visited = new Set<string>();
  const pad = INDENT.repeat(indent);

  while (cur !== null && cur !== stopId) {
    if (visited.has(cur)) {
      throw new CodegenError(
        "Yürütme kabloları bir döngü oluşturuyor (bir node kendi zincirine geri bağlanmış). " +
          "Döngü kurmak için 'İken Döngüsü' veya 'Dongu' node'unu kullanın."
      );
    }
    visited.add(cur);

    const node = ctx.byId.get(cur);
    if (!node) break;

    switch (node.type) {
      case "say": {
        const d = node.data as SayData;
        lines.push(`${pad}say ${exprOrPlaceholder(d.expression, "İfade", "Yazdır")}`);
        cur = nextFrom(ctx, cur, "out");
        break;
      }
      case "varDecl": {
        const d = node.data as VarDeclData;
        const name = exprOrPlaceholder(d.name, "Ad", "Değişken Tanımla");
        const value = exprOrPlaceholder(d.value, "Değer", "Değişken Tanımla");
        lines.push(`${pad}${d.varType} ${name} = ${value}`);
        cur = nextFrom(ctx, cur, "out");
        break;
      }
      case "assign": {
        const d = node.data as AssignData;
        const name = exprOrPlaceholder(d.name, "Ad", "Değer Ata");
        const value = exprOrPlaceholder(d.value, "Değer", "Değer Ata");
        lines.push(`${pad}${name} = ${value}`);
        cur = nextFrom(ctx, cur, "out");
        break;
      }
      case "ifElse": {
        const d = node.data as IfElseData;
        const condition = exprOrPlaceholder(d.condition, "Koşul", "Eğer / Değilse");
        lines.push(`${pad}eger ${condition}:`);

        const trueStart = nextFrom(ctx, cur, "true");
        const falseStart = nextFrom(ctx, cur, "false");
        if (!trueStart) {
          throw new CodegenError(
            "'Eğer / Değilse' node'unun 'true' çıkışına en az bir node bağlanmalı."
          );
        }
        const merge = findMergeNode(ctx, trueStart, falseStart);

        genChain(ctx, trueStart, merge, indent + 1, lines);

        if (falseStart) {
          lines.push(`${pad}degilse:`);
          genChain(ctx, falseStart, merge, indent + 1, lines);
        }

        cur = merge;
        break;
      }
      case "whileLoop": {
        const d = node.data as WhileLoopData;
        const condition = exprOrPlaceholder(d.condition, "Koşul", "İken Döngüsü");
        lines.push(`${pad}iken ${condition}:`);

        const bodyStart = nextFrom(ctx, cur, "body");
        if (!bodyStart) {
          throw new CodegenError(
            "'İken Döngüsü' node'unun 'body' çıkışına en az bir node bağlanmalı."
          );
        }
        genChain(ctx, bodyStart, null, indent + 1, lines);
        cur = nextFrom(ctx, cur, "done");
        break;
      }
      case "forLoop": {
        const d = node.data as ForLoopData;
        const varName = exprOrPlaceholder(d.varName, "Değişken", "Dongu");
        const from = exprOrPlaceholder(d.from, "Başlangıç", "Dongu");
        const to = exprOrPlaceholder(d.to, "Bitiş", "Dongu");
        lines.push(`${pad}dongu ${varName} = ${from} dan ${to}:`);

        const bodyStart = nextFrom(ctx, cur, "body");
        if (!bodyStart) {
          throw new CodegenError("'Dongu' node'unun 'body' çıkışına en az bir node bağlanmalı.");
        }
        genChain(ctx, bodyStart, null, indent + 1, lines);
        cur = nextFrom(ctx, cur, "done");
        break;
      }
      case "start": {
        cur = nextFrom(ctx, cur, "out");
        break;
      }
      default:
        cur = null;
    }
  }
}

export function generateDpp(nodes: BpNode[], edges: Edge[]): string {
  const start = nodes.find((n) => n.type === "start");
  if (!start) {
    throw new CodegenError("Canvas'ta bir 'Başlangıç' node'u olmalı.");
  }

  const ctx = buildContext(nodes, edges);
  const lines: string[] = [];
  genChain(ctx, nextFrom(ctx, start.id, "out"), null, 0, lines);

  if (lines.length === 0) {
    return "# Başlangıç node'una bir şeyler bağlayın — canvas şu an boş bir program üretiyor.\n";
  }

  return lines.join("\n") + "\n";
}
