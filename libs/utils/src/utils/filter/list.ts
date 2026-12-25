// Define a generic type for filterable items
type FilterableItem = object;

/**
 * Recursively extracts all string values from an object, including nested objects.
 *
 * @private
 * @param {object} obj - The object to extract string values from
 * @returns {string[]} Array of all string values found in the object
 */
const getAllStringValues = (obj: object): string[] => {
  const values: string[] = [];

  const extractStrings = (o: object) => {
    for (const key in o) {
      const value = (o as Record<string, unknown>)[key];
      if (typeof value === "string") {
        values.push(value);
      } else if (typeof value === "object" && value !== null) {
        extractStrings(value);
      }
    }
  };

  extractStrings(obj);
  return values;
};

/**
 * Filters items by checking if any string value in the item (including nested) contains the filter value.
 * Case-insensitive matching.
 *
 * @private
 * @template T - Type extending FilterableItem
 * @param {T[]} items - Array of items to filter
 * @param {string} filterValue - The search string to match against
 * @returns {T[]} Filtered array of items that match the filter value
 */
const filterFn = <T extends FilterableItem>(
  items: T[],
  filterValue: string
): T[] => {
  const lowerCaseFilterValue = filterValue.toLowerCase();
  return items.filter((item) =>
    getAllStringValues(item).some((value) =>
      value.toLowerCase().includes(lowerCaseFilterValue)
    )
  );
};

/**
 * Filters an array of items by searching through all string values (including nested objects).
 * Performs case-insensitive substring matching on all string properties.
 *
 * @template T - Type extending FilterableItem (object with string properties)
 * @param {T[]} items - Array of items to filter
 * @param {string} filterValue - The search string to match against item properties
 * @returns {T[]} Filtered array containing only items that match the filter value
 * @example
 * const users = [
 *   { name: 'John', address: { city: 'Tehran' } },
 *   { name: 'Jane', address: { city: 'Isfahan' } }
 * ];
 * filterItems(users, 'tehran') // Returns [{ name: 'John', address: { city: 'Tehran' } }]
 * filterItems(users, 'jane')   // Returns [{ name: 'Jane', address: { city: 'Isfahan' } }]
 */
export const filterItems = <T extends FilterableItem>(
  items: T[],
  filterValue: string
): T[] => {
  return filterFn(items, filterValue);
};
