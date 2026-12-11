/**
 * Check whether a value is undefined.
 */
export function isUndefined(value: unknown): value is undefined {
    return typeof value === 'undefined';
}

/**
 * Check whether a value is defined (not undefined).
 */
export function isDefined<T>(value: T | undefined): value is T {
    return typeof value !== 'undefined';
}

/**
 * Check whether a value is a string.
 */
export function isString(value: unknown): value is string {
    return typeof value === 'string';
}

/**
 * Check whether a value is a finite number (not NaN).
 */
export function isNumber(value: unknown): value is number {
    return typeof value === 'number' && !Number.isNaN(value);
}

/**
 * Resolve a target HTMLElement from a CSS selector string or element reference.
 */
export function resolveElement(element: HTMLElement | string): HTMLElement {
    const target = isString(element) ? document.querySelector<HTMLElement>(element) : element;
    if (!target || !(target instanceof HTMLElement)) {
        throw new Error('TimeSchedule: target element was not found.');
    }
    return target;
}

/**
 * Split space-separated CSS class names into a clean array.
 */
export function splitClasses(className?: string): string[] {
    if (!isString(className) || !className) {
        return [];
    }
    return className.trim().split(/\s+/).filter(Boolean);
}

/**
 * Add space-separated CSS classes safely to an element.
 */
export function addClasses(element: HTMLElement, className?: string): void {
    const classes = splitClasses(className);
    for (let i = 0; i < classes.length; i++) {
        element.classList.add(classes[i]);
    }
}

/**
 * Remove space-separated CSS classes safely from an element.
 */
export function removeClasses(element: HTMLElement, className?: string): void {
    const classes = splitClasses(className);
    for (let i = 0; i < classes.length; i++) {
        element.classList.remove(classes[i]);
    }
}

/**
 * Convert a CSS class name into a class selector.
 */
export function classSelector(name: string): string {
    return `.${name}`;
}

/**
 * Format a numeric value as a CSS pixel string.
 */
export function toPx(value: number): string {
    return `${value}px`;
}

/**
 * Clamp a numeric value within [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(value, max));
}

/**
 * Snap a numeric value to the nearest multiple of step.
 */
export function snapToStep(value: number, step: number): number {
    return Math.round(value / step) * step;
}

/**
 * Convert time string (HH:mm) to seconds.
 */
export function calcStringTime(str: string): number {
    const slice = String(str).split(':');
    const h = Number(slice[0]) * 60 * 60;
    const i = Number(slice[1]) * 60;
    return h + i;
}

/**
 * Format seconds into time string (HH:mm).
 */
export function formatTime(val: number): string {
    const i1 = val % 3600;
    const h = '' + Math.floor(val / 36000) + Math.floor((val / 3600) % 10);
    const i = '' + Math.floor(i1 / 600) + Math.floor((i1 / 60) % 10);
    return h + ':' + i;
}
