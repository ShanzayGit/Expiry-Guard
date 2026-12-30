import { computeRunOut, lowStockAlertAt } from "./medicine";

// Decides which "running out" notifications to schedule. Pure logic, no phone APIs.
//
//  medicines  : [{ id, name, quantity, doses }]
//  state      : what was remembered last time: { [itemId]: { notifyAt, notified } }
//  takenToday : { [itemId]: ["08:00", ...] }  slots already taken today
//
// Returns:
//  alerts     : [{ itemId, name, when: "later" | "now", at, runOut }]
//  nextState  : the new state to remember
//
// Rules:
//  - the alert is for 9:00 the day before the last dose
//  - if that time is still ahead, schedule it
//  - if it has already passed (less than a day left), send it once, now,
//    and never again until the medicine is refilled
export function planLowStockAlerts({
  medicines,
  state = {},
  now = new Date(),
  takenToday = {},
}) {
  const alerts = [];
  const nextState = {};

  for (const medicine of medicines) {
    const runOut = computeRunOut(
      medicine.doses,
      medicine.quantity,
      now,
      takenToday[medicine.id] || [],
    );
    if (!runOut) continue; // lasts longer than a year, or no schedule

    const notifyAt = lowStockAlertAt(runOut);
    const previous = state[medicine.id] || {};

    if (notifyAt > now) {
      alerts.push({
        itemId: medicine.id,
        name: medicine.name,
        when: "later",
        at: notifyAt,
        runOut,
      });
      nextState[medicine.id] = {
        notifyAt: notifyAt.toISOString(),
        notified: false,
      };
    } else {
      // A time that was scheduled earlier and has passed means it was already sent
      const alreadySent =
        Boolean(previous.notified) ||
        Boolean(previous.notifyAt && new Date(previous.notifyAt) <= now);

      if (!alreadySent) {
        alerts.push({
          itemId: medicine.id,
          name: medicine.name,
          when: "now",
          at: now,
          runOut,
        });
      }
      nextState[medicine.id] = {
        notifyAt: previous.notifyAt ?? null,
        notified: true,
      };
    }
  }

  return { alerts, nextState };
}
