"use client";

import { useState } from "react";
import { useBlueprintStore } from "@/lib/store";
import { useRunProgram } from "@/lib/useRunProgram";

export function TopBar() {
  const status = useBlueprintStore((s) => s.status);
  const run = useRunProgram();
  const [busy, setBusy] = useState(false);

  const handleRun = async () => {
    setBusy(true);
    await run();
    setBusy(false);
  };

  return (
    <header className="h-14 shrink-0 border-b border-blueprint-line bg-blueprint-panel/80 flex items-center justify-between px-4">
      <div className="flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-sm border border-cyan/70 flex items-center justify-center text-cyan text-[11px] font-display font-bold">
          D++
        </div>
        <div>
          <h1 className="font-display text-[13px] font-semibold text-ink leading-none">
            D++ Blueprint
          </h1>
          <p className="text-[10px] text-muted leading-none mt-0.5">
            Görsel node editörü — tarayıcıda gerçek D++ yorumlayıcısı
          </p>
        </div>
      </div>

      <button
        onClick={handleRun}
        disabled={busy || status === "running"}
        className="flex items-center gap-2 px-4 py-1.5 rounded font-display text-[12px] font-semibold tracking-wide bg-amber text-blueprint-bg hover:bg-amber-soft disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        <span>{busy || status === "running" ? "Çalışıyor…" : "▶ Çalıştır"}</span>
      </button>
    </header>
  );
}
