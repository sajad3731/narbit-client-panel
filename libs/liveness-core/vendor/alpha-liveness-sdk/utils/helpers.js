/**
 * Utility helper functions
 */

/**
 * Convert a data URI to Blob
 * @param {string} dataURI - The data URI to convert
 * @return {Blob} - The resulting Blob
 */
export function dataURItoBlob(dataURI) {
    let byteString = atob(dataURI.split(",")[1]);
    let mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
    let ab = new ArrayBuffer(byteString.length);
    let ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
}

/**
 * Debounce function to limit the rate at which a function can fire
 * @param {Function} func - The function to debounce
 * @param {number} wait - The time to wait in milliseconds
 * @param {boolean} immediate - Whether to trigger the function immediately
 * @return {Function} - The debounced function
 */
export function debounce(func, wait, immediate) {
    let timeout;

    return function () {
        let context = this,
            args = arguments;
        let callNow = immediate && !timeout;

        clearTimeout(timeout);

        timeout = setTimeout(function () {
            timeout = null;
            if (!immediate) {
                func.apply(context, args);
            }
        }, wait);

        if (callNow) func.apply(context, args);
    };
}

/**
 * Task queue manager to handle async operations in sequence
 */
export class TaskQueue {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
    }

    /**
     * Add a task to the queue
     * @param {Function} task - The task to add
     */
    addTask(task) {
        this.queue.push(task);
        if (!this.isProcessing) {
            this.processQueue();
        }
    }

    /**
     * Process tasks in the queue
     */
    async processQueue() {
        this.isProcessing = true;

        while (this.queue.length > 0) {
            const task = this.queue.shift();
            await task();
        }

        this.isProcessing = false;
    }
}
