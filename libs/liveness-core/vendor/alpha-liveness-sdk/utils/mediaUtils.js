/**
 * Media utilities for camera and microphone access
 */

/**
 * Get user media stream (camera and microphone)
 * @param {Object} constraints - The media constraints
 * @return {Promise<MediaStream>} - The media stream
 */
export async function getUserMedia(
    constraints = {
        video: {
            width: 1280,
            height: 720,
            frameRate: { ideal: 15 },
            facingMode: "user",
        },
        audio: true,
    },
) {
    try {
        return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
        console.error("Error accessing media devices:", error);
        throw error;
    }
}

/**
 * Release media stream resources
 * @param {MediaStream} stream - The media stream to release
 */
export function releaseMediaStream(stream) {
    if (stream && stream.getTracks) {
        stream.getTracks().forEach((track) => {
            track.stop();
        });
    }
}

/**
 * Create a media recorder for the given stream
 * @param {MediaStream} stream - The media stream to record
 * @param {string} mimeType - The preferred MIME type
 * @return {MediaRecorder} - The media recorder
 */
export function createMediaRecorder(stream, mimeType) {
    // Determine supported MIME type
    const supportedMimeType = MediaRecorder.isTypeSupported(mimeType)
        ? mimeType
        : "video/webm";

    return new MediaRecorder(stream, { mimeType: supportedMimeType });
}

/**
 * Check if video track is enabled in stream
 * @param {MediaStream} stream - The media stream to check
 * @return {boolean} - Whether video track is enabled
 */
export function isVideoEnabled(stream) {
    const videoTrack = stream.getVideoTracks()[0];
    return videoTrack && videoTrack.enabled;
}

/**
 * Check if audio track is enabled in stream
 * @param {MediaStream} stream - The media stream to check
 * @return {boolean} - Whether audio track is enabled
 */
export function isAudioEnabled(stream) {
    const audioTrack = stream.getAudioTracks()[0];
    return audioTrack && audioTrack.enabled;
}
