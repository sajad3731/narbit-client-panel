import {
  containsIRR,
  containsTMN,
  replaceTMNWithIRR,
  replaceIRRWithTMN,
} from "./../../utils";

describe("currencyConversionUtils", () => {
  describe("containsIRR", () => {
    it('should return true if the value contains "IRR"', () => {
      expect(containsIRR("This is IRR")).toBe(true);
    });

    it('should return false if the value does not contain "IRR"', () => {
      expect(containsIRR("This is TMN")).toBe(false);
    });
  });

  describe("containsTMN", () => {
    it('should return true if the value contains "TMN"', () => {
      expect(containsTMN("This is TMN")).toBe(true);
    });

    it('should return false if the value does not contain "TMN"', () => {
      expect(containsTMN("This is IRR")).toBe(false);
    });
  });

  describe("replaceTMNWithIRR", () => {
    it('should replace "TMN" with "IRR" in a string', () => {
      expect(replaceTMNWithIRR("This is TMN")).toBe("This is IRR");
    });

    it('should replace "TMN" with "IRR" in an array of strings', () => {
      expect(replaceTMNWithIRR(["This is TMN", "Another TMN"])).toEqual([
        "This is IRR",
        "Another IRR",
      ]);
    });

    it('should return the original string if "TMN" is not present', () => {
      expect(replaceTMNWithIRR("This is IRR")).toBe("This is IRR");
    });

    it('should return the original array if "TMN" is not present', () => {
      expect(replaceTMNWithIRR(["This is IRR", "Another IRR"])).toEqual([
        "This is IRR",
        "Another IRR",
      ]);
    });
  });

  describe("replaceIRRWithTMN", () => {
    it('should replace "IRR" with "TMN" in a string', () => {
      expect(replaceIRRWithTMN("This is IRR")).toBe("This is TMN");
    });

    it('should replace "IRR" with "TMN" in an array of strings', () => {
      expect(replaceIRRWithTMN(["This is IRR", "Another IRR"])).toEqual([
        "This is TMN",
        "Another TMN",
      ]);
    });

    it('should return the original string if "IRR" is not present', () => {
      expect(replaceIRRWithTMN("This is TMN")).toBe("This is TMN");
    });

    it('should return the original array if "IRR" is not present', () => {
      expect(replaceIRRWithTMN(["This is TMN", "Another TMN"])).toEqual([
        "This is TMN",
        "Another TMN",
      ]);
    });
  });
});
