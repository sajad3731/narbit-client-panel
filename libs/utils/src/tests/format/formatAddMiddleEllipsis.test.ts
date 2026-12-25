import { addMiddleEllipsis } from "../../utils"; // Replace with the actual module name

describe("addMiddleEllipsis", () => {
  it("should return the original string if its length is less than the threshold", () => {
    const shortString = "short";
    expect(addMiddleEllipsis(shortString)).toBe(shortString);
  });

  it("should add ellipsis in the middle if the string length is equal to the threshold", () => {
    const thresholdString = "12345678901234567890";
    const expected = "123456...567890";
    expect(addMiddleEllipsis(thresholdString)).toBe(expected);
  });

  it("should add ellipsis in the middle if the string length is greater than the threshold", () => {
    const longString = "abcdefghijklmnopqrstuvwxyz";
    const expected = "abcdef...uvwxyz";
    expect(addMiddleEllipsis(longString)).toBe(expected);
  });

  it("should handle an empty string", () => {
    const emptyString = "";
    expect(addMiddleEllipsis(emptyString)).toBe(emptyString);
  });

  it("should handle a string that is exactly the length of the visible characters plus ellipsis", () => {
    const exactLengthString = "123456...654321";
    expect(addMiddleEllipsis(exactLengthString)).toBe("123456...654321");
  });

  it("should handle a string that is just over the threshold length", () => {
    const slightlyLongString = "abcdefghijklmnopqrstu";
    const expected = "abcdef...pqrstu";
    expect(addMiddleEllipsis(slightlyLongString)).toBe(expected);
  });
});
