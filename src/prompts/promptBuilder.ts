import { OptimizationMode } from "./systemPrompt";

export function getModeLabel(mode: OptimizationMode): string {
  const labels: Record<OptimizationMode, string> = {
    quick: "Quick Rewrite",
    professional: "Professional",
    senior: "Senior Engineer",
    architecture: "Architecture & Planning",
    bugfix: "Bug Fixing",
    review: "Code Review"
  };
  return labels[mode];
}
