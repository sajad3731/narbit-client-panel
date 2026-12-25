import { calculateTotalPages } from "../../utils";

describe("calculateTotalPages", () => {
  test("returns 0 when totalItems is less than or equal to itemsPerPage", () => {
    expect(calculateTotalPages(10, 10)).toBe(0);
    expect(calculateTotalPages(5, 10)).toBe(0);
  });

  test("returns the correct number of pages when totalItems is greater than itemsPerPage", () => {
    expect(calculateTotalPages(20, 10)).toBe(2);
    expect(calculateTotalPages(25, 10)).toBe(3);
    expect(calculateTotalPages(30, 10)).toBe(3);
  });

  test("returns 0 for invalid inputs", () => {
    expect(calculateTotalPages(10, 0)).toBe(0);
    expect(calculateTotalPages(10, -1)).toBe(0);
    expect(calculateTotalPages(-10, 10)).toBe(0);
  });

  test("returns 0 when totalItems is 0", () => {
    expect(calculateTotalPages(0, 10)).toBe(0);
  });
});
