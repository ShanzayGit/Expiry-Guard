// Pure helpers for medicine dose schedules (no React, easy to test).
//
// A schedule is stored as rows:  { weekday, time }
//   weekday: 1 = Sunday, 2 = Monday ... 7 = Saturday  (same as expo-notifications)
//   time:    "HH:MM" in 24 hour form, local time

export const WEEKDAYS = [
  { id: 2, label: "Mon" },
  { id: 3, label: "Tue" },
  { id: 4, label: "Wed" },
  { id: 5, label: "Thu" },
  { id: 6, label: "Fri" },
  { id: 7, label: "Sat" },
  { id: 1, label: "Sun" },
];

export const MAX_TIMES_PER_DAY = 6;
export const DEFAULT_TIME = "08:00";

const pad = (number) => String(number).padStart(2, "0");

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function labelOf(weekday) {
  return WEEKDAYS.find((day) => day.id === weekday)?.label ?? "";
}

export function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

// "20:05" -> "8:05 PM"
export function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${pad(minutes)} ${suffix}`;
}

export function dateToTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Sorted, no duplicates
export function sortTimes(times) {
  return [...new Set(times)].sort(
    (a, b) => timeToMinutes(a) - timeToMinutes(b),
  );
}

// A time that is not in the list yet (used by "+ Add time")
export function nextFreeTime(times) {
  const options = [
    "08:00",
    "12:00",
    "14:00",
    "18:00",
    "20:00",
    "22:00",
    "10:00",
  ];
  return options.find((time) => !times.includes(time)) ?? "09:30";
}

// Local date as "YYYY-MM-DD"
export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/* editor state <-> rows  */

// The state the schedule editor works with:
//  days        : weekday numbers that are selected
//  mode        : "same" (one list of times for every day) | "custom" (a list per day)
//  sharedTimes : times used in "same" mode
//  customTimes : { [weekday]: times } used in "custom" mode
export function emptySchedule() {
  return {
    days: [],
    mode: "same",
    sharedTimes: [DEFAULT_TIME],
    customTimes: {},
  };
}

export function scheduleToRows(schedule) {
  const rows = [];

  for (const day of schedule.days) {
    const times =
      schedule.mode === "same"
        ? schedule.sharedTimes
        : schedule.customTimes[day] || [];

    for (const time of sortTimes(times)) {
      rows.push({ weekday: day, time });
    }
  }

  return rows;
}

export function rowsToSchedule(rows = []) {
  if (rows.length === 0) return emptySchedule();

  const byDay = {};
  for (const row of rows) {
    if (!byDay[row.weekday]) byDay[row.weekday] = [];
    byDay[row.weekday].push(row.time);
  }

  const days = Object.keys(byDay).map(Number);
  const customTimes = {};
  for (const day of days) customTimes[day] = sortTimes(byDay[day]);

  const firstDay = WEEKDAYS.find((day) => days.includes(day.id)).id;
  const first = JSON.stringify(customTimes[firstDay]);
  const allSame = days.every(
    (day) => JSON.stringify(customTimes[day]) === first,
  );

  return {
    days,
    mode: allSame ? "same" : "custom",
    sharedTimes: customTimes[firstDay],
    customTimes,
  };
}

// Returns an error text, or "" when the schedule is fine.
// No selected days is allowed: it just means "no reminders".
export function validateSchedule(schedule) {
  if (schedule.days.length === 0) return "";

  if (schedule.mode === "same") {
    return schedule.sharedTimes.length === 0 ? "Add at least one time." : "";
  }

  for (const day of schedule.days) {
    if ((schedule.customTimes[day] || []).length === 0) {
      return `Add a time for ${labelOf(day)}.`;
    }
  }
  return "";
}

// Lines to show on the details screen, e.g. ["Mon, Wed: 8:00 AM, 8:00 PM"]
export function scheduleLines(rows = []) {
  if (rows.length === 0) return [];

  const schedule = rowsToSchedule(rows);
  const selected = WEEKDAYS.filter((day) => schedule.days.includes(day.id));

  if (schedule.mode === "same") {
    const dayText =
      selected.length === 7
        ? "Every day"
        : selected.map((d) => d.label).join(", ");
    return [`${dayText}: ${schedule.sharedTimes.map(formatTime).join(", ")}`];
  }

  return selected.map(
    (day) =>
      `${day.label}: ${schedule.customTimes[day.id].map(formatTime).join(", ")}`,
  );
}

/* ----------------------- what is due, what runs out ----------------------- */

// Dose times that fall on a given date
export function dosesOnDate(rows = [], date = new Date()) {
  const weekday = date.getDay() + 1; // JS: 0 = Sunday  ->  ours: 1 = Sunday
  return sortTimes(
    rows.filter((row) => row.weekday === weekday).map((row) => row.time),
  );
}

// When will the last dose be taken? Walks forward through the schedule and
// uses up one dose per slot. Returns a Date, or null when there is no
// schedule, nothing left, or it lasts more than about a year.
//  skipTodayTimes: today's slots already taken (they are already subtracted)
export function computeRunOut(
  rows,
  quantity,
  from = new Date(),
  skipTodayTimes = [],
) {
  if (!rows || rows.length === 0 || quantity <= 0) return null;

  let remaining = quantity;

  for (let offset = 0; offset <= 400; offset += 1) {
    const day = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate() + offset,
    );

    for (const time of dosesOnDate(rows, day)) {
      if (offset === 0 && skipTodayTimes.includes(time)) continue;

      const [hours, minutes] = time.split(":").map(Number);
      const at = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate(),
        hours,
        minutes,
      );

      if (at <= from) continue; // already in the past

      remaining -= 1;
      if (remaining === 0) return at;
    }
  }

  return null;
}

// The reminder is sent the day before the run-out day, at 9:00
export function lowStockAlertAt(runOut) {
  return new Date(
    runOut.getFullYear(),
    runOut.getMonth(),
    runOut.getDate() - 1,
    9,
    0,
    0,
  );
}

// "today", "tomorrow" or "Tue, 6 Jan"
export function runOutLabel(runOut, now = new Date()) {
  const dayDiff = Math.round((startOfDay(runOut) - startOfDay(now)) / 86400000);

  if (dayDiff <= 0) return "today";
  if (dayDiff === 1) return "tomorrow";

  return runOut.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
