"use client";

import { useMemo } from "react";
import { tokenizeBionicText } from "@/lib/bionicParser";

export interface BionicTextProps {
  text: string;
  enabled: boolean;
  intensity?: number;
}

/**
 * Renders text with optional Bionic Reading fixation anchors on word prefixes.
 */
export function BionicText({
  text,
  enabled,
  intensity = 0.45,
}: BionicTextProps) {
  const tokens = useMemo(
    () => (enabled ? tokenizeBionicText(text, intensity) : null),
    [enabled, intensity, text]
  );

  if (!enabled || !tokens) {
    return <>{text}</>;
  }

  return (
    <>
      {tokens.map((token) =>
        token.isWord ? (
          <span key={token.id}>
            <strong className="font-bold">{token.lead}</strong>
            <span className="opacity-80">{token.tail}</span>
          </span>
        ) : (
          <span key={token.id}>{token.lead}</span>
        )
      )}
    </>
  );
}
