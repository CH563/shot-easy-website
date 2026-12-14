/**
 * Largest combined input we start a job for (and the most FizzDrop holds for you). A policy, not a
 * measurement: 128 MiB per GiB of reported device memory, capped at 1 GiB (the engine's WASM heap
 * tops out at 2 GiB).
 */
export function inputBudget() {
  const MiB = 1024 * 1024;
  const gib = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return gib ? Math.min(gib * 128, 1024) * MiB : 512 * MiB;
}
