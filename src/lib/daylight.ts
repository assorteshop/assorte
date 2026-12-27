// «Час» on the first screen: the visitor moves the hour, the light in the room follows.

export const EVENING = 21;
export const MORNING = 9;

/** 1 = full morning light, 0 = evening. Fades between 12:30 and 20:30. */
export const daylight = (hour: number) => Math.max(0, Math.min(1, (20.5 - hour) / 8));

/** 9.25 → «09:15». */
export function clock(hour: number) {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
