/**
 * Minimal, dependency-free input validation helpers.
 * Every public API validates and clamps its input before touching the database.
 */

export function asString(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function isEmail(value: string): boolean {
  // Pragmatic RFC-5322-inspired check; full RFC compliance is unnecessary here.
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value) && value.length <= 254;
}

export function isStrongEnoughPassword(value: string): boolean {
  return value.length >= 8 && value.length <= 200;
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

export function oneOfOrNull<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : null;
}

export function normalizeHostname(value: unknown): string | null {
  const raw = asString(value, 253).toLowerCase();
  // RFC 1123 hostname labels; allows subdomains like node01.rexacloud.io
  if (!/^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(raw)) {
    return null;
  }
  return raw;
}

export function toInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

export function errorMessage(err: unknown, fallback: string): string {
  // Never leak internal error details to clients; log server-side instead.
  if (process.env.NODE_ENV !== "production" && err instanceof Error) {
    return err.message;
  }
  return fallback;
}
