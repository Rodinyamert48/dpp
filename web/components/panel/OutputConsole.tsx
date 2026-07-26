"use client";

import { useBlueprintStore } from "@/lib/store";

const STATUS_LABEL: Record<string, { text: string; color: string }> = {
  idle: { text: "Hazır", color: "#7FA8CE" },
  running: { text: "Çalışıyor…", color: "#F2B84B" },
  ok: { text: "Tamamlandı", color: "#7FE0B4" },
  error: { text: "Hata", color: "#FF6B6B" },
};

export function OutputConsole() {
  const output = useBlueprintStore((s) => s.output);
  const status = useBlueprintStore((s) => s.status);
  const label = STATUS_LABEL[status];

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-blueprint-line flex items-center justify-between">
        <span className="font-display text-[11px] uppercase tracking-[0.12em] text-cyan">
          Konsol Çıktısı
        </span>
        <span className="text-[10px] font-mono" style={{ color: label.color }}>
          ● {label.text}
        </span>
      </div>
      <div className="flex-1 overflow-auto px-3 py-2.5 text-[12px] font-mono leading-relaxed">
        {output.length === 0 ? (
          <p className="text-muted">Henüz çalıştırılmadı. Sağ üstteki &quot;Çalıştır&quot;a basın.</p>
        ) : (
          output.map((line, i) => (
            <div key={i} className="text-ink whitespace-pre-wrap">
              {line}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
