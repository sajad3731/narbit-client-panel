/**
 * Copies the provided text to the system clipboard using the Clipboard API.
 *
 * @param {string} text - The text to copy to the clipboard
 * @returns {Promise<void>} A promise that resolves when the text has been copied
 * @throws {Error} If the clipboard API is not available or the operation fails
 * @example
 * await copyToClipboard('Hello, World!')
 * // Text 'Hello, World!' is now in the clipboard
 */
export const copyToClipboard = async (text: string): Promise<void> => {
  await navigator.clipboard.writeText(text);
};
