export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function makeId() {
  // randomUUID is collision-safe enough for transient UI keys; fallback keeps older browsers alive.
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

export function formatCompactInt(n) {
  // Compact display prevents leaderboard columns from jittering when scores grow.
  if (Number.isNaN(n)) return "0";
  if (n >= 1000000) return `${Math.round(n / 100000) / 10}M`;
  if (n >= 1000) return `${Math.round(n / 100) / 10}K`;
  return String(n);
}

export function validateUsername(username) {
  // Restricting characters avoids awkward sanitization paths across REST routes and socket events.
  return /^[a-zA-Z0-9_]{1,16}$/.test(String(username || ""));
}

