/**
 * Jalali → Gregorian conversion (jalaali-js algorithm, MIT).
 * @see https://github.com/jalaali/jalaali-js
 */
function div(a: number, b: number): number {
  return ~~(a / b);
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * ((gm + 9) % 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(j % 1461, 4) * 5 + 308;
  const gd = div(i % 153, 5) + 1;
  const gm = (div(i, 153) % 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
    2192, 2262, 2324, 2394, 2456, 3178,
  ];
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  let jump = 0;
  let jm: number;
  let i: number;

  if (jy < jp || jy >= breaks[bl - 1]) {
    throw new Error(`Invalid Jalali year ${jy}`);
  }

  for (i = 1; i < bl; i += 1) {
    jm = breaks[i]!;
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(jump % 33, 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div((n % 33) + 3, 4);
  if (jump % 33 === 4 && jump - n === 4) leapJ += 1;

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }

  let leap = (((n + 1) % 33) - 1) % 4;
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function jalaliToGregorian(
  jy: number,
  jm: number,
  jd: number
): { gy: number; gm: number; gd: number } {
  return d2g(j2d(jy, jm, jd));
}

const SHAMSI_DATE_REGEX = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/;

/**
 * Converts a Shamsi (Jalali) date string to a Unix timestamp in milliseconds (UTC midnight).
 * Accepts `YYYY/MM/DD` or `YYYY-MM-DD` (e.g. `1405/05/03`, `1405-05-03`).
 *
 * Use the result with {@link formatDate} so browsers parse a Gregorian instant, not a Shamsi string.
 *
 * @param {string} date - Shamsi date string
 * @returns {number} Unix timestamp in milliseconds
 * @throws {Error} If the date string is invalid
 * @example
 * shamsiDateStringToTimestamp('1405/05/03')
 * // → Date.UTC(2026, 6, 25)
 * formatDate(shamsiDateStringToTimestamp('1405-05-03'), { year: 'numeric', month: '2-digit', day: '2-digit' })
 */
export function shamsiDateStringToTimestamp(date: string): number {
  const match = date.trim().match(SHAMSI_DATE_REGEX);
  if (!match) {
    throw new Error("Invalid shamsi date string");
  }

  const jy = Number(match[1]);
  const jm = Number(match[2]);
  const jd = Number(match[3]);

  if (jm < 1 || jm > 12 || jd < 1 || jd > 31) {
    throw new Error("Invalid shamsi date string");
  }

  const { gy, gm, gd } = jalaliToGregorian(jy, jm, jd);
  return Date.UTC(gy, gm - 1, gd);
}

/**
 * Formats a date string or timestamp using Persian (fa-IR) locale with customizable options.
 * Replaces Persian commas with " | " separator.
 *
 * @param {string | number} date - ISO 8601 / YYYY-MM-DD string, or Unix timestamp (ms)
 * @param {Intl.DateTimeFormatOptions} [formatOptions] - Options for date/time formatting
 * @param {'toLocaleDateString' | 'toLocaleTimeString'} [formatFunction='toLocaleDateString'] - Which formatting function to use
 * @returns {string} Formatted date string in Persian locale with " | " as separator
 * @throws {Error} If the date input is invalid
 * @example
 * formatDate('2024-01-15T10:30:00Z')
 * // Returns "۱۴۰۲/۱۰/۲۵ | ۱۰:۳۰"
 * formatDate('2024-01-15', { year: 'numeric', month: 'long' }, 'toLocaleDateString')
 * // Returns formatted Persian date
 */
export const formatDate = (
  date: string | number,
  formatOptions: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  },
  formatFunction:
    | "toLocaleDateString"
    | "toLocaleTimeString" = "toLocaleDateString"
): string => {
  if (date == null || (typeof date !== "number" && typeof date !== "string")) {
    throw new Error("Invalid date input");
  }

  let utcDate: Date;

  if (typeof date === "number") {
    utcDate = new Date(date);
  } else {
    const looseDateRegex = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;
    if (looseDateRegex.test(date)) {
      utcDate = new Date(`${date}T00:00:00.000Z`);
    } else {
      const isUTC = date.endsWith("Z");
      utcDate = new Date(isUTC ? date : date.concat("Z"));
    }
  }

  if (isNaN(utcDate.getTime())) {
    throw new Error("Invalid date input");
  }

  const formattedDate = utcDate[formatFunction]("fa-IR", formatOptions);
  return formattedDate.replace(/،|,/g, " | ");
};
