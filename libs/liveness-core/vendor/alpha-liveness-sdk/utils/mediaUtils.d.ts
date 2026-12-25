/**
 * Media utilities for camera and microphone access
 */
/**
 * Get user media stream (camera and microphone)
 * @param {Object} constraints - The media constraints
 * @return {Promise<MediaStream>} - The media stream
 */
export function getUserMedia(constraints?: Object): Promise<MediaStream>;
/**
 * Release media stream resources
 * @param {MediaStream} stream - The media stream to release
 */
export function releaseMediaStream(stream: MediaStream): void;
/**
 * Create a media recorder for the given stream
 * @param {MediaStream} stream - The media stream to record
 * @param {string} mimeType - The preferred MIME type
 * @return {MediaRecorder} - The media recorder
 */
export function createMediaRecorder(stream: MediaStream, mimeType: string): MediaRecorder;
/**
 * Check if video track is enabled in stream
 * @param {MediaStream} stream - The media stream to check
 * @return {boolean} - Whether video track is enabled
 */
export function isVideoEnabled(stream: MediaStream): boolean;
/**
 * Check if audio track is enabled in stream
 * @param {MediaStream} stream - The media stream to check
 * @return {boolean} - Whether audio track is enabled
 */
export function isAudioEnabled(stream: MediaStream): boolean;
//# sourceMappingURL=mediaUtils.d.ts.map