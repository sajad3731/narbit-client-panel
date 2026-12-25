export function GIFEncoder(opt?: {}): {
    reset(): void;
    finish(): void;
    bytes(): Uint8Array<ArrayBuffer>;
    bytesView(): Uint8Array<ArrayBuffer>;
    readonly buffer: ArrayBuffer;
    readonly stream: {
        readonly buffer: ArrayBuffer;
        reset(): void;
        bytesView(): Uint8Array<ArrayBuffer>;
        bytes(): Uint8Array<ArrayBuffer>;
        writeByte(byte: any): void;
        writeBytes(data: any, offset?: number, byteLength?: any): void;
        writeBytesView(data: any, offset?: number, byteLength?: any): void;
    };
    writeHeader: () => void;
    writeFrame(index: any, width: any, height: any, opts?: {}): void;
};
export function quantize(rgba: any, maxColors: any, opts?: {}): any[][];
export function applyPalette(rgba: any, palette: any, format?: string): Uint8Array<ArrayBuffer>;
//# sourceMappingURL=gifenc.d.ts.map