import { convertTime } from "../convert/time";

/**
 * Formats a duration in seconds into a human-readable time string (HH:MM:SS or MM:SS).
 *
 * @param {number} seconds - The duration in seconds to format
 * @returns {string} Formatted time string. Returns "HH:MM:SS" if hours > 0, otherwise "MM:SS"
 * @example
 * formatTime(3661) // Returns "01:01:01"
 * formatTime(125)  // Returns "02:05"
 * formatTime(5)    // Returns "00:05"
 */
export const formatTime = (seconds: number) => {
  const timeConverter = convertTime(seconds);

  const hours = timeConverter.hours.toString().padStart(2, "0");
  const minutes = timeConverter.minutes.toString().padStart(2, "0");
  const remainingSeconds = timeConverter.seconds.toString().padStart(2, "0");

  if (timeConverter.hours > 0) {
    return `${hours}:${minutes}:${remainingSeconds}`;
  } else {
    return `${minutes}:${remainingSeconds}`;
  }
};
