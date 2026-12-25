/**
 * Converts a duration in seconds into hours, minutes, and seconds.
 *
 * @param {number} seconds - The total duration in seconds
 * @returns {{hours: number, minutes: number, seconds: number}} An object containing hours, minutes, and remaining seconds
 * @example
 * convertTime(3661) // Returns { hours: 1, minutes: 1, seconds: 1 }
 * convertTime(125)  // Returns { hours: 0, minutes: 2, seconds: 5 }
 * convertTime(3600) // Returns { hours: 1, minutes: 0, seconds: 0 }
 */
export const convertTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return {
    hours: hours,
    minutes: minutes,
    seconds: remainingSeconds,
  };
};
