/**
 * Calculates the time difference in seconds between a given end time and the current time.
 *
 * @param {string} endTime - The target end time in a format parseable by Date constructor (ISO 8601 recommended)
 * @returns {number} The time difference in seconds (positive if endTime is in the future, negative if in the past)
 * @example
 * timeDifference('2024-03-20T15:00:00Z') // Returns seconds until that time
 * timeDifference('2023-01-01T00:00:00Z') // Returns negative seconds (past time)
 */
export const timeDifference = (endTime: string) => {
  const MILLISECOND = 1000;

  const expireTime = new Date(endTime).getTime();
  const currentTime = new Date().getTime();

  return Math.floor((expireTime - currentTime) / MILLISECOND);
};
