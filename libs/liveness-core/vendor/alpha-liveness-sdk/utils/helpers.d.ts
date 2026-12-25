/**
 * Utility helper functions
 */
/**
 * Convert a data URI to Blob
 * @param {string} dataURI - The data URI to convert
 * @return {Blob} - The resulting Blob
 */
export function dataURItoBlob(dataURI: string): Blob;
/**
 * Debounce function to limit the rate at which a function can fire
 * @param {Function} func - The function to debounce
 * @param {number} wait - The time to wait in milliseconds
 * @param {boolean} immediate - Whether to trigger the function immediately
 * @return {Function} - The debounced function
 */
export function debounce(func: Function, wait: number, immediate: boolean): Function;
/**
 * Task queue manager to handle async operations in sequence
 */
export class TaskQueue {
    queue: any[];
    isProcessing: boolean;
    /**
     * Add a task to the queue
     * @param {Function} task - The task to add
     */
    addTask(task: Function): void;
    /**
     * Process tasks in the queue
     */
    processQueue(): Promise<void>;
}
//# sourceMappingURL=helpers.d.ts.map