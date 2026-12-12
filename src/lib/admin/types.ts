import type { requireAdmin } from "./auth";
export type AwaitedAdmin=Awaited<ReturnType<typeof requireAdmin>>;
