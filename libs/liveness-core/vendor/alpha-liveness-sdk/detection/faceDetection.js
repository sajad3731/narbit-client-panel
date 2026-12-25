/**
 * Face detection utilities
 */
// Using locally loaded libraries instead of npm packages
import { dataURItoBlob } from "../utils/helpers.js";

// These variables will be initialized during setup
let blazeFace;
let tf;
let wasmBackend;

/**
 * Initialize libraries from local scripts
 * @param {string} libsPath - Path to the libraries folder
 * @return {Promise<void>} - Promise that resolves when libs are loaded
 */
export async function initLibraries(libsPath) {
    // Load TensorFlow.js library
    await loadScript(libsPath + "tensorflow.min.js");
    tf = window.tf;
    
    // Load BlazeFace library
    await loadScript(libsPath + "blazeface.min.js");
    blazeFace = window.blazeface;
    
    // Load WASM backend
    await loadScript(libsPath + "tf-backend-wasm.min.js");
    wasmBackend = window.tf.wasm;
}

/**
 * Helper function to load script dynamically
 * @param {string} src - Script source URL
 * @return {Promise<void>} - Promise that resolves when script is loaded
 */
function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve();
        script.onerror = (e) => reject(e);
        document.head.appendChild(script);
    });
}

/**
 * Load BlazeFace model for face detection
 * @param {string} modelPath - Path to the model
 * @return {Promise<Object>} - The loaded model
 */
export async function loadBlazeFaceModel(modelPath) {
    if (!blazeFace) {
        throw new Error("BlazeFace library not initialized. Call initLibraries first.");
    }
    return await blazeFace.load({
        scoreThreshold: 0.95,
        maxFaces: 1,
        modelUrl: modelPath + "model.json",
        fromTFHub: false,
    });
}

/**
 * Setup TensorFlow with WASM backend
 * @param {string} wasmPath - Path to WASM files
 * @return {Promise<void>} - Promise that resolves when TF is ready
 */
export async function setupTensorflow(wasmPath) {
    if (!tf || !wasmBackend) {
        throw new Error("TensorFlow libraries not initialized. Call initLibraries first.");
    }
    
    // Set path to WASM binary
    tf.wasm.setWasmPaths(wasmPath, true);

    await tf.ready();
    await tf.setBackend("wasm");
}

/**
 * Check if the face is properly positioned within the oval mask
 * @param {Object} face - Face detection data
 * @param {HTMLVideoElement} videoElement - The video element
 * @return {Object} - Position validation results
 */
export function isFaceProperlyPositioned(face, videoElement) {
    if (!face) return { isValid: false, message: "صورت شناسایی نشد" };

    const start = face.topLeft;
    const end = face.bottomRight;
    const size = [end[0] - start[0], end[1] - start[1]];

    // Get video dimensions
    const videoWidth = videoElement.videoWidth;
    const videoHeight = videoElement.videoHeight;

    // Calculate face center position
    const faceCenterX = start[0] + size[0] / 2;
    const faceCenterY = start[1] + size[1] / 2;

    // Calculate video center
    const videoCenterX = videoWidth / 2;
    const videoCenterY = videoHeight / 2;

    // Calculate acceptable position range (oval area in center)
    // Balance between being strict enough but allowing face rotation
    const horizontalTolerance = videoWidth * 0.20; // 20% of video width
    const verticalTolerance = videoHeight * 0.20; // 20% of video height
    
    // Check if face is properly centered - stricter positioning requirements
    const isHorizontallyAligned = Math.abs(faceCenterX - videoCenterX) < horizontalTolerance;
    const isVerticallyAligned = Math.abs(faceCenterY - videoCenterY) < verticalTolerance;
    
    // NEW CHECK: Make sure face boundaries are not outside the acceptable oval area
    // Calculate face boundaries
    const faceLeft = start[0];
    const faceRight = end[0];
    const faceTop = start[1];
    const faceBottom = end[1];
    
    // Calculate oval dimensions (larger to allow for face rotation)
    const ovalWidth = videoWidth * 0.6; // Increased from 50% to 60% of video width
    const ovalHeight = videoHeight * 0.75; // Increased from 65% to 75% of video height
    
    // Calculate oval boundaries
    const ovalLeft = videoCenterX - ovalWidth / 2;
    const ovalRight = videoCenterX + ovalWidth / 2;
    const ovalTop = videoCenterY - ovalHeight / 2;
    const ovalBottom = videoCenterY + ovalHeight / 2;
    
    // Check if any part of the face exceeds oval boundaries by more than allowed overhang
    // Increased allowance for face rotation
    const maxOverhang = 0.25; // Increased from 10% to 25% of face size
    const isWithinOvalBoundaries = 
        faceLeft > ovalLeft - size[0] * maxOverhang &&
        faceRight < ovalRight + size[0] * maxOverhang &&
        faceTop > ovalTop - size[1] * maxOverhang &&
        faceBottom < ovalBottom + size[1] * maxOverhang;

    // Check if face is too small or too large
    const idealFaceWidth = videoWidth * 0.5; // Face should be about 50% of frame width
    const sizeRatio = size[0] / idealFaceWidth;
    // Stricter about being too close (max size ratio reduced to 1.3)
    // but more lenient about being too far (min size ratio reduced to 0.4)
    const isSizeAppropriate = sizeRatio > 0.4 && sizeRatio < 1.3; // Between 40% and 130% of ideal size

    // Now check ALL conditions: face must be centered, of proper size, AND within oval boundaries
    if (!isHorizontallyAligned || !isVerticallyAligned || !isSizeAppropriate || !isWithinOvalBoundaries) {
        let message = "لطفا صورت خود را در کادر قرار دهید";

        // Handle different error conditions with more specific messages
        if (!isWithinOvalBoundaries) {
            // If face is outside oval boundaries, this is highest priority error
            // Determine which side is out of bounds
            // ساده‌سازی پیام‌ها - برای همه حالت‌های خارج از کادر، فقط یک پیام نمایش داده می‌شود
            message = "لطفا صورت خود را در کادر قرار دهید";

        } else if (!isHorizontallyAligned) {
            // ساده‌سازی - پیام کلی
            message = "لطفا صورت خود را در کادر قرار دهید";

        } else if (!isVerticallyAligned) {
            if (faceCenterY < videoCenterY) {
                message = "لطفا صورت خود را پایین‌تر بیاورید";
            } else {
                message = "لطفا صورت خود را بالاتر بیاورید";
            }
        } else if (!isSizeAppropriate) {
            if (sizeRatio < 0.6) {
                message = "لطفا به دوربین نزدیک‌تر شوید";
            } else {
                message = "لطفا از دوربین دورتر شوید";
            }
        }

        return {
            isValid: false,
            message,
            position: {
                faceCenterX,
                faceCenterY,
                videoCenterX,
                videoCenterY,
                horizontalOffset: faceCenterX - videoCenterX,
                verticalOffset: faceCenterY - videoCenterY,
                sizeRatio,
            },
        };
    }

    return {
        isValid: true,
        message: "",
        position: {
            faceCenterX,
            faceCenterY,
            videoCenterX,
            videoCenterY,
            horizontalOffset: faceCenterX - videoCenterX,
            verticalOffset: faceCenterY - videoCenterY,
            sizeRatio,
        },
    };
}

/**
 * Detect face in video element
 * @param {Object} model - The BlazeFace model
 * @param {HTMLVideoElement} videoElement - The video element
 * @param {number} threshold - Rotation threshold
 * @return {Promise<Object>} - Detection results
 */
export async function detectFace(model, videoElement, threshold = 1.2) {
    const predictions = await model.estimateFaces(videoElement, false);

    if (predictions.length === 0) {
        return null;
    }

    const face = predictions[0];
    const start = face.topLeft;
    const end = face.bottomRight;
    const size = [end[0] - start[0], end[1] - start[1]];

    // Get facial landmarks
    const eyeRight = face.landmarks[0];
    const eyeLeft = face.landmarks[1];

    // Check if face is too tilted (vertical tilt) - more tolerance for liveness
    // Original was 0.1, increased to 0.15 for more flexibility during rotation
    if (Math.abs(eyeRight[1] - eyeLeft[1]) / size[1] > 0.15) {
        return null;
    }

    const nose = face.landmarks[2];

    // Calculate rotation angle
    let ry = (eyeLeft[0] + (eyeRight[0] - eyeLeft[0]) / 2 - nose[0]) / size[0];
    ry = ry * 10;

    // Clamp rotation value
    if (ry >= threshold) {
        ry = threshold;
    } else if (ry <= -threshold) {
        ry = -threshold;
    }

    // Determine if face is frontal - significantly increased tolerance for rotation
    // Original was ±0.35, increased to ±0.55 for better liveness completion
    const isFrontal = ry <= 0.55 && ry >= -0.55;

    // Capture face image if frontal
    let faceImage = null;
    if (isFrontal) {
        faceImage = captureFaceImage(videoElement, start, end, size);
    }

    // Check face position
    const positionCheck = isFaceProperlyPositioned(face, videoElement);

    return {
        rotationY: ry,
        isFrontal,
        faceImage,
        face,
        size,
        positionCheck,
    };
}
function captureFaceImage(videoElement, start, end, size) {
    // Intrinsic video dimensions
    const videoWidth = videoElement.videoWidth || 640;
    const videoHeight = videoElement.videoHeight || 480;

    // Determine the visible container (what user actually sees with object-fit: cover)
    let containerWidth = videoElement.clientWidth || videoWidth;
    let containerHeight = videoElement.clientHeight || videoHeight;
    const wrapper = videoElement.closest(".alpha-video-wrapper");
    if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        if (rect && rect.width && rect.height) {
            containerWidth = rect.width;
            containerHeight = rect.height;
        }
    }

    const videoRatio = videoWidth / videoHeight;
    const containerRatio = containerWidth / containerHeight;

    // Compute the source rectangle inside the raw video that corresponds to the visible area
    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = videoWidth;
    let sourceHeight = videoHeight;

    if (videoRatio > containerRatio) {
        // Video is wider than container - crop sides (left/right)
        sourceHeight = videoHeight;
        sourceWidth = videoHeight * containerRatio;
        sourceX = (videoWidth - sourceWidth) / 2;
    } else {
        // Video is taller than container - crop top/bottom
        sourceWidth = videoWidth;
        sourceHeight = videoWidth / containerRatio;
        sourceY = (videoHeight - sourceHeight) / 2;
    }

    // Set output canvas size to match the visible aspect ratio, scaled down if needed
    const maxDimension = 768;
    const baseW = containerWidth;
    const baseH = containerHeight;
    const scale = Math.min(maxDimension / Math.max(baseW, baseH), 1);
    const targetWidth = Math.round(baseW * scale);
    const targetHeight = Math.round(baseH * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext("2d");

    // Draw exactly the visible portion of the video into the destination canvas
    context.drawImage(
        videoElement,
        Math.floor(sourceX), Math.floor(sourceY), Math.floor(sourceWidth), Math.floor(sourceHeight),
        0, 0, targetWidth, targetHeight
    );

    return dataURItoBlob(canvas.toDataURL("image/jpeg", 0.92));
}
