import { vi } from "vitest";
import { copyToClipboard } from "../../utils";

const writeTextMock = vi.fn();
Object.defineProperty(navigator, "clipboard", {
  value: {
    writeText: writeTextMock,
  },
  configurable: true,
});

describe("copyToClipboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call navigator.clipboard.writeText with the correct text", async () => {
    const text = "Hello, world!";

    await copyToClipboard(text);

    expect(writeTextMock).toHaveBeenCalledWith(text);
  });

  it("should handle errors from navigator.clipboard.writeText", async () => {
    const text = "Hello, world!";
    const error = new Error("Clipboard write failed");
    writeTextMock.mockRejectedValueOnce(error);

    await expect(copyToClipboard(text)).rejects.toThrow(
      "Clipboard write failed"
    );
  });
});
