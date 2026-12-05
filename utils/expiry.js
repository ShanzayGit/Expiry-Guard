const MIN_YEAR = 2015;
const MAX_YEAR = 2060;

const MONTHS = {
  JAN: 1,
  JANUARY: 1,
  FEB: 2,
  FEBRUARY: 2,
  MAR: 3,
  MARCH: 3,
  APR: 4,
  APRIL: 4,
  MAY: 5,
  JUN: 6,
  JUNE: 6,
  JUL: 7,
  JULY: 7,
  AUG: 8,
  AUGUST: 8,
  SEP: 9,
  SEPT: 9,
  SEPTEMBER: 9,
  OCT: 10,
  OCTOBER: 10,
  NOV: 11,
  NOVEMBER: 11,
  DEC: 12,
  DECEMBER: 12,
};

// Only these labels are allowed to introduce expiry dates.
const EXPIRY_LABELS =
  /\b(BEST\s*BEFORE|USE\s*BY|EXPIRATION|EXPIRY|EXPIRES|EXPIRE|EXP|BBE|BB|E|B)\b\s*[:#-]?/gi;

// Manufacturing labels are boundaries, NOT expiry labels.
const OTHER_LABELS =
  /\b(MFG|MFD|MANUFACTURE|MANUFACTURED|PROD|PRODUCTION|PACKED|PKD|DOM)\b/gi;

function normalizeText(input) {
  return String(input || "")
    .toUpperCase()
    .replace(/\bO(?=\d)/g, "0")
    .replace(/(\d)O\b/g, "$10")
    .replace(/[ \t]+/g, " ");
}

function expandYear(year) {
  const value = Number(year);

  if (String(year).length === 2) {
    return value <= 49 ? 2000 + value : 1900 + value;
  }

  return value;
}

function buildIso(year, month, day = null) {
  year = Number(year);
  month = Number(month);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    year < MIN_YEAR ||
    year > MAX_YEAR ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }

  const lastDay = new Date(year, month, 0).getDate();

  day = day === null ? lastDay : Number(day);

  if (!Number.isInteger(day) || day < 1 || day > lastDay) {
    return null;
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// Find the first valid date in the text following an expiry label.
function parseDate(segment) {
  let match;

  // YYYY/MM/DD, YYYY-MM-DD, YYYY MM DD
  const yearFirst = /\b(20\d{2})[\s/.-]+(\d{1,2})[\s/.-]+(\d{1,2})\b/;

  match = segment.match(yearFirst);

  if (match) {
    const iso = buildIso(match[1], match[2], match[3]);
    if (iso) return { iso, original: match[0] };
  }

  // DD/MM/YYYY, DD-MM-YY, DD MM YYYY
  const dayFirst = /\b(\d{1,2})[\s/.-]+(\d{1,2})[\s/.-]+(\d{2}|\d{4})\b/;

  match = segment.match(dayFirst);

  if (match) {
    const iso = buildIso(expandYear(match[3]), match[2], match[1]);

    if (iso) return { iso, original: match[0] };
  }

  // MM/YY, MM-YY, MM.YY, MM YY
  // Example: 04/26 = 30 April 2026
  const monthYear = /\b(0?[1-9]|1[0-2])[\s/.-]+(\d{2}|20\d{2})\b/;

  match = segment.match(monthYear);

  if (match) {
    const iso = buildIso(expandYear(match[2]), match[1]);

    if (iso) return { iso, original: match[0] };
  }

  // DD MONTH YYYY, e.g. 25 DEC 2027
  const namedDate = /\b(\d{1,2})\s+([A-Z]+)\s+(20\d{2})\b/;

  match = segment.match(namedDate);

  if (match && MONTHS[match[2]]) {
    const iso = buildIso(match[3], MONTHS[match[2]], match[1]);

    if (iso) return { iso, original: match[0] };
  }

  // MONTH YYYY, e.g. DEC 2027
  const namedMonth = /\b([A-Z]+)\s+(20\d{2})\b/;

  match = segment.match(namedMonth);

  if (match && MONTHS[match[1]]) {
    const iso = buildIso(match[2], MONTHS[match[1]]);

    if (iso) return { iso, original: match[0] };
  }

  return null;
}

export function findExpiryCandidates(input) {
  const text = normalizeText(input);

  if (!text.trim()) return [];

  const labels = [];

  // Find every allowed expiry label.
  EXPIRY_LABELS.lastIndex = 0;

  let match;

  while ((match = EXPIRY_LABELS.exec(text)) !== null) {
    labels.push({
      label: match[0].trim(),
      start: match.index,
      end: EXPIRY_LABELS.lastIndex,
    });
  }

  // Find manufacturing labels so their dates are excluded.
  const boundaries = [];

  OTHER_LABELS.lastIndex = 0;

  while ((match = OTHER_LABELS.exec(text)) !== null) {
    boundaries.push(match.index);
  }

  const candidates = [];

  for (const label of labels) {
    const start = label.end;

    // Only inspect text shortly after the expiry label.
    // Stop before another expiry or manufacturing label.
    let end = Math.min(start + 45, text.length);

    for (const next of labels) {
      if (next.start > label.start && next.start < end) {
        end = next.start;
      }
    }

    for (const boundary of boundaries) {
      if (boundary >= start && boundary < end) {
        end = boundary;
      }
    }

    const segment = text.slice(start, end);
    const found = parseDate(segment);

    if (!found) continue;

    candidates.push({
      iso: found.iso,
      original: found.original,
      label: label.label,
      score: 10,
    });
  }

  // Remove duplicate dates.
  const unique = [];

  for (const candidate of candidates) {
    const existing = unique.find((item) => item.iso === candidate.iso);

    if (!existing) {
      unique.push(candidate);
    }
  }

  return unique;
}

export function daysLeft(iso) {
  if (!validIso(iso)) return null;

  const [year, month, day] = iso.split("-").map(Number);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(year, month - 1, day);
  expiry.setHours(0, 0, 0, 0);

  return Math.ceil((expiry.getTime() - today.getTime()) / 86400000);
}

export function expiryStatus(iso) {
  const days = daysLeft(iso);

  //if (days === null) return "unknown";
  if (days < 0) return "expired";
  //if (days <= 7) return "critical";
  if (days <= 30) return "soon";

  return "safe";
}

export function formatInWords(iso) {
  if (!validIso(iso)) return iso;

  const [year, month, day] = iso.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function validIso(iso) {
  if (typeof iso !== "string") return false;

  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) return false;

  return buildIso(match[1], match[2], match[3]) === iso;
}
