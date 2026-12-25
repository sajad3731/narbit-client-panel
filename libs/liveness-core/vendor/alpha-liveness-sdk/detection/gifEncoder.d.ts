/**
 * Create a canvas for capturing frames for GIF
 * @param {HTMLVideoElement} videoElement - The video element
 * @param {number} maxHeight - Maximum height for the GIF
 * @return {Object} - Canvas and dimensions
 */
export function createGifCanvas(videoElement: HTMLVideoElement, maxHeight?: number): Object;
/**
 * Capture a frame for the liveness GIF
 * @param {HTMLCanvasElement} canvas - The canvas to draw to
 * @param {HTMLVideoElement} videoElement - The video element
 * @return {Object} - Frame data with palette
 */
export function captureFrame(canvas: HTMLCanvasElement, videoElement: HTMLVideoElement): Object;
/**
 * Generate a GIF from collected frames
 * @param {Array} frames - Array of frame data
 * @return {Blob} - GIF blob
 */
export function generateGif(frames: any[]): Blob;
/**
 * Calculate the reference index for a rotation value
 * @param {number} rotationY - The rotation value
 * @param {number} threshold - The rotation threshold
 * @param {number} numFrames - Number of reference frames
 * @return {number} - The reference index
 */
export function calculateReferenceIndex(rotationY: number, threshold: number, numFrames: number): number;
//# sourceMappingURL=gifEncoder.d.ts.map