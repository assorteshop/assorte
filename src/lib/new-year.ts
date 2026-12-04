// New Year mood on the home page: falling snow and a small Santa with a fir tree.
// It switches itself on and off by the date (the visitor's own clock), so nothing has to be removed
// after the holidays. To change the dates, edit the two lines below.

const FROM = { month: 12, day: 1 }; // from 1 December…
const TO = { month: 1, day: 14 }; // …to 14 January (Старий Новий рік) inclusive

/** Is the New Year decoration on for this date? The season runs over the turn of the year. */
export function isNewYearSeason(d: Date) {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const afterFrom = m > FROM.month || (m === FROM.month && day >= FROM.day);
  const beforeTo = m < TO.month || (m === TO.month && day <= TO.day);
  return afterFrom || beforeTo;
}

/** Pause between Santa's walks: 5–10 seconds, as the owner asked. */
export const santaPause = (random = Math.random()) => 5000 + Math.round(random * 5000);
