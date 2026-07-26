"use client";

import { useBlueprintStore } from "@/lib/store";

export function CodePanel() {
  const code = useBlueprintStore((s) => s.code);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-blueprint-line flex items-center justify-between">
        <span className="font-display text-[11px] uppercase tracking-[0.12em] text-cyan">
          Üretilen .dpp Kodu
        </span>
      </div>
      <pre className="flex-1 overflow-auto px-3 py-2.5 text-[12px] leading-relaxed font-mono text-ink whitespace-pre-wrap">
        {code || "// Canvas'a node ekleyip Başlangıç'a bağlayınca kod burada belirir"}
      </pre>
    </div>
  );
}
