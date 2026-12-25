/**
 * GIF encoding utilities
 */
import { applyPalette, GIFEncoder, quantize } from "../gifenc.js";

/**
 * Create a canvas for capturing frames for GIF
 * @param {HTMLVideoElement} videoElement - The video element
 * @param {number} maxHeight - Maximum height for the GIF
 * @return {Object} - Canvas and dimensions
 */
export function createGifCanvas(videoElement, maxHeight = 300) {
    const gifHeight = Math.min(videoElement.videoHeight, maxHeight);
    const gifWidth =
        (videoElement.videoWidth * gifHeight) / videoElement.videoHeight;

    const gifCanvas = document.createElement("canvas");
    gifCanvas.height = gifHeight;
    gifCanvas.width = gifWidth;

    return {
        canvas: gifCanvas,
        width: gifWidth,
        height: gifHeight,
    };
}

/**
 * Capture a frame for the liveness GIF
 * @param {HTMLCanvasElement} canvas - The canvas to draw to
 * @param {HTMLVideoElement} videoElement - The video element
 * @return {Object} - Frame data with palette
 */
export function captureFrame(canvas, videoElement) {
    const ctx = canvas.getContext("2d", {
        willReadFrequently: true,
    });

    ctx.drawImage(
        videoElement,
        0,
        0,
        videoElement.videoWidth,
        videoElement.videoHeight,
        0,
        0,
        canvas.width,
        canvas.height,
    );

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const palette = quantize(imageData.data, 256);
    const index = applyPalette(imageData.data, palette);

    return {
        index,
        width: canvas.width,
        height: canvas.height,
        palette,
    };
}

/**
 * Generate a GIF from collected frames
 * @param {Array} frames - Array of frame data
 * @return {Blob} - GIF blob
 */
export function generateGif(frames) {
    const encoder = GIFEncoder();

    frames.forEach((frame) => {
        if (frame) {
            const palette = frame.palette;
            encoder.writeFrame(frame.index, frame.width, frame.height, {
                palette,
            });
        }
    });

    encoder.finish();
    const output = encoder.bytes();
    return new Blob([output], { type: "image/gif" });
}

/**
 * Calculate the reference index for a rotation value
 * @param {number} rotationY - The rotation value
 * @param {number} threshold - The rotation threshold
 * @param {number} numFrames - Number of reference frames
 * @return {number} - The reference index
 */
export function calculateReferenceIndex(rotationY, threshold, numFrames) {
    return parseInt(
        ((rotationY + threshold) / (threshold * 2)) * (numFrames - 1),
    );
}
