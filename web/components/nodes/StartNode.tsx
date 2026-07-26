"use client";

import { NodeShell } from "./NodeShell";

export function StartNode({ selected }: { selected?: boolean }) {
  return (
    <NodeShell title="Başlangıç" icon="▶" accent="#8FD9FB" execIn={false} selected={selected}>
      <p className="text-[11px] text-muted leading-snug">
        Program buradan başlar. Çalıştırmayı buraya bağlı zincir üzerinden takip eder.
      </p>
    </NodeShell>
  );
}
