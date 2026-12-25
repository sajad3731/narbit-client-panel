/**
 * Initialize libraries from local scripts
 * @param {string} libsPath - Path to the libraries folder
 * @return {Promise<void>} - Promise that resolves when libs are loaded
 */
export function initLibraries(libsPath: string): Promise<void>;
/**
 * Load BlazeFace model for face detection
 * @param {string} modelPath - Path to the model
 * @return {Promise<Object>} - The loaded model
 */
export function loadBlazeFaceModel(modelPath: string): Promise<Object>;
/**
 * Setup TensorFlow with WASM backend
 * @param {string} wasmPath - Path to WASM files
 * @return {Promise<void>} - Promise that resolves when TF is ready
 */
export function setupTensorflow(wasmPath: string): Promise<void>;
/**
 * Check if the face is properly positioned within the oval mask
 * @param {Object} face - Face detection data
 * @param {HTMLVideoElement} videoElement - The video element
 * @return {Object} - Position validation results
 */
export function isFaceProperlyPositioned(face: Object, videoElement: HTMLVideoElement): Object;
/**
 * Detect face in video element
 * @param {Object} model - The BlazeFace model
 * @param {HTMLVideoElement} videoElement - The video element
 * @param {number} threshold - Rotation threshold
 * @return {Promise<Object>} - Detection results
 */
export function detectFace(model: Object, videoElement: HTMLVideoElement, threshold?: number): Promise<Object>;
//# sourceMappingURL=faceDetection.d.ts.map