"use client";

import type { NodeKind } from "@/lib/graph-types";
import { NODE_COLORS, NODE_LABELS } from "@/lib/graph-types";

const GROUPS: { title: string; kinds: NodeKind[] }[] = [
  { title: "Değişkenler", kinds: ["varDecl", "assign"] },
  { title: "Çıktı", kinds: ["say"] },
  { title: "Akış Kontrolü", kinds: ["ifElse", "whileLoop", "forLoop"] },
];

const ICONS: Record<NodeKind, string> = {
  start: "▶",
  say: "🖨",
  varDecl: "＋",
  assign: "↦",
  ifElse: "◇",
  whileLoop: "↻",
  forLoop: "↺",
};

export function NodePalette() {
  const onDragStart = (event: React.DragEvent, kind: NodeKind) => {
    event.dataTransfer.setData("application/dpp-node", kind);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="w-56 shrink-0 border-r border-blueprint-line bg-blueprint-panel/60 overflow-y-auto">
      <div className="px-4 pt-4 pb-2">
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-cyan">
          Node Paleti
        </h2>
        <p className="text-[10.5px] text-muted mt-1 leading-snug">
          Bir node&apos;u canvas&apos;a sürükleyin.
        </p>
      </div>

      {GROUPS.map((group) => (
        <div key={group.title} className="px-3 pb-3">
          <p className="text-[10px] uppercase tracking-wider text-muted px-1 mb-1.5">
            {group.title}
          </p>
          <div className="flex flex-col gap-1.5">
            {group.kinds.map((kind) => (
              <div
                key={kind}
                draggable
                onDragStart={(e) => onDragStart(e, kind)}
                className="flex items-center gap-2 px-2.5 py-2 rounded border cursor-grab active:cursor-grabbing bg-blueprint-panel2 border-blueprint-line hover:border-cyan/70 transition-colors"
                style={{ borderLeftColor: NODE_COLORS[kind], borderLeftWidth: 3 }}
              >
                <span className="text-sm" style={{ color: NODE_COLORS[kind] }}>
                  {ICONS[kind]}
                </span>
                <span className="text-[12px] text-ink">{NODE_LABELS[kind]}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
