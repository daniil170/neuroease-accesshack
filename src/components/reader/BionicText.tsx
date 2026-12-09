"use client";

import { useMemo } from "react";
import { renderBionicText } from "@/lib/bionicParser";
import type { BionicIntensity } from "@/lib/types";

export interface BionicTextProps {
  text: string;
  intensity: BionicIntensity;
}

/**
 * Memoized Bionic Reading component rendering word fixation anchors cleanly.
 */
export function BionicText({ text, intensity }: BionicTextProps) {
  const rendered = useMemo(
    () => renderBionicText(text, intensity),
    [intensity, text]
  );

  return <>{rendered}</>;
}
