export const SITE_NAME = "The Problem Index";
export const TAGLINE = "Real problems, and who's fixing them.";

// "Character.ai (sold in bankruptcy, Dec 2026)" -> { name: "Character.ai", note: "sold in bankruptcy, Dec 2026" }
// Display only. problems.json keeps the original string.
export function splitName(raw) {
  const m = raw.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? { name: m[1], note: m[2] } : { name: raw, note: null };
}

export function money(usd) {
  if (usd == null) return "Amount not disclosed";
  if (usd >= 1e9) return `$${+(usd / 1e9).toFixed(2)} billion`;
  if (usd >= 1e6) return `$${+(usd / 1e6).toFixed(1)} million`;
  return `$${usd.toLocaleString("en-US")}`;
}

export function longDate(iso) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC", year: "numeric", month: "long", day: "numeric",
  });
}

export const url = (path) => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

// "Is it working?" answers, in the order of STATUS_COLORS.
export const STATUSES = ["Not proven yet", "Needs improvement", "Not working yet", "Working well"];
export const STATUS_COLORS = ["#ffb347", "#7cc4ff", "#ff5d4d", "#6dffb0"];
