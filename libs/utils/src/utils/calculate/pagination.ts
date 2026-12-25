/**
 * Calculates the total number of pages needed for pagination.
 * Returns 0 if itemsPerPage is invalid (<= 0), totalItems is negative, or result is 1 page or less.
 *
 * @param {number} totalItems - The total number of items to paginate
 * @param {number} itemsPerPage - The number of items per page
 * @returns {number} The total number of pages (0 if invalid input or <= 1 page)
 * @example
 * calculateTotalPages(100, 10) // Returns 10
 * calculateTotalPages(25, 10)   // Returns 3
 * calculateTotalPages(5, 10)    // Returns 0 (less than 1 page)
 * calculateTotalPages(10, 0)    // Returns 0 (invalid itemsPerPage)
 */
export const calculateTotalPages = (
  totalItems: number,
  itemsPerPage: number
): number => {
  if (itemsPerPage <= 0 || totalItems < 0) {
    return 0;
  }

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  return totalPages <= 1 ? 0 : totalPages;
};
