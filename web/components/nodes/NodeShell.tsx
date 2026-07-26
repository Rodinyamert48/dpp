"use client";

import { Handle, Position } from "@xyflow/react";
import type { ReactNode } from "react";

interface ExecOut {
  id: string;
  label: string;
  /** dikey konum, yüzde olarak (üstten) */
  top: string;
}

interface NodeShellProps {
  title: string;
  icon: string;
  accent: string;
  execIn?: boolean;
  execOuts?: ExecOut[];
  children?: ReactNode;
  selected?: boolean;
}

export function NodeShell({
  title,
  icon,
  accent,
  execIn = true,
  execOuts = [{ id: "out", label: "", top: "50%" }],
  children,
  selected,
}: NodeShellProps) {
  return (
    <div className={`bp-node ${selected ? "selected" : ""}`}>
      <span className="tick-bl" />
      <span className="tick-br" />

      {execIn && (
        <Handle
          type="target"
          position={Position.Left}
          id="in"
          className="exec"
          style={{ top: 20 }}
        />
      )}

      <div className="bp-node-header" style={{ color: accent }}>
        <span aria-hidden>{icon}</span>
        <span>{title}</span>
      </div>

      {children && <div className="bp-node-body">{children}</div>}

      {execOuts.map((out) => (
        <div key={out.id} style={{ position: "relative" }}>
          <Handle
            type="source"
            position={Position.Right}
            id={out.id}
            className="exec"
            style={{ top: out.top }}
          />
          {out.label && (
            <span
              className="absolute text-[9px] uppercase tracking-wide text-muted"
              style={{ top: out.top, right: 14, transform: "translateY(-50%)" }}
            >
              {out.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
