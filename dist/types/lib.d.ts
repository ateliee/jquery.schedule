/**
 * Check whether a value is undefined.
 */
export declare function isUndefined(value: unknown): value is undefined;
/**
 * Check whether a value is defined (not undefined).
 */
export declare function isDefined<T>(value: T | undefined): value is T;
/**
 * Check whether a value is a string.
 */
export declare function isString(value: unknown): value is string;
/**
 * Check whether a value is a finite number (not NaN).
 */
export declare function isNumber(value: unknown): value is number;
/**
 * Resolve a target HTMLElement from a CSS selector string or element reference.
 */
export declare function resolveElement(element: HTMLElement | string): HTMLElement;
/**
 * Split space-separated CSS class names into a clean array.
 */
export declare function splitClasses(className?: string): string[];
/**
 * Add space-separated CSS classes safely to an element.
 */
export declare function addClasses(element: HTMLElement, className?: string): void;
/**
 * Remove space-separated CSS classes safely from an element.
 */
export declare function removeClasses(element: HTMLElement, className?: string): void;
/**
 * Convert a CSS class name into a class selector.
 */
export declare function classSelector(name: string): string;
/**
 * Format a numeric value as a CSS pixel string.
 */
export declare function toPx(value: number): string;
/**
 * Clamp a numeric value within [min, max].
 */
export declare function clamp(value: number, min: number, max: number): number;
/**
 * Snap a numeric value to the nearest multiple of step.
 */
export declare function snapToStep(value: number, step: number): number;
/**
 * Convert time string (HH:mm) to seconds.
 */
export declare function calcStringTime(str: string): number;
/**
 * Format seconds into time string (HH:mm).
 */
export declare function formatTime(val: number): string;
