import type { RowData, ScheduleBgData, ScheduleData, ScheduleInput, TimelineKey, TimelineRowData, TimeScheduleInstance, TimeScheduleOptions } from './types';
export type { RowData, ScheduleBgData, ScheduleData, ScheduleInput, TimelineKey, TimelineRowData, TimeScheduleInstance, TimeScheduleOptions } from './types';
/**
 * Vanilla TypeScript TimeSchedule component (no jQuery required).
 */
export default class TimeSchedule implements TimeScheduleInstance {
    private static _instances;
    readonly element: HTMLElement;
    private setting;
    private saveData;
    private _barMeta;
    private _timelineOrder;
    private _resizeObserver;
    private _headerCell;
    private _header;
    private _headerScroll;
    private _data;
    private _dataScroll;
    private _mainBox;
    private _mainScroll;
    private _main;
    private _onScroll;
    private _onResize;
    /**
     * Convert time string (HH:mm) to seconds.
     */
    static calcStringTime(str: string): number;
    /**
     * Format seconds into time string (HH:mm).
     */
    static formatTime(val: number): string;
    constructor(element: HTMLElement | string, options?: TimeScheduleOptions);
    /**
     * Convert time string (HH:mm) to seconds.
     */
    calcStringTime(str: string): number;
    /**
     * Format seconds into time string (HH:mm).
     */
    formatTime(val: number): string;
    /**
     * Get all schedule items.
     */
    scheduleData(): ScheduleData[];
    /**
     * Get timeline data with grouped schedules.
     */
    timelineData(): TimelineRowData[];
    /**
     * Clear all schedule bars while keeping timeline rows.
     */
    resetData(): this;
    /**
     * Add a schedule bar to the specified timeline.
     */
    addSchedule(timeline: TimelineKey, data: ScheduleInput): this;
    /**
     * Add a timeline row.
     */
    addRow(timeline: TimelineKey, data: RowData): this;
    /**
     * Clear all rows and schedule bars.
     */
    resetRowData(): this;
    /**
     * Replace all rows with new data.
     */
    setRows(data: Record<string, RowData>): this;
    /**
     * Enable or disable dragging on schedule bars.
     */
    setDraggable(enable: boolean): this;
    /**
     * Enable or disable resizing on schedule bars.
     */
    setResizable(enable: boolean): this;
    /**
     * Destroy the instance, removing listeners and generated DOM nodes.
     */
    destroy(): void;
    /**
     * Initialize DOM structure, listeners, and initial rows.
     */
    private _init;
    /**
     * Get total timeline grid width in pixels.
     */
    private _getTotalWidth;
    /**
     * Resolve a timeline key or numeric index into a DOM timeline index.
     */
    private _resolveTimelineIndex;
    /**
     * Get number of existing schedules on a timeline.
     */
    private _getScheduleCount;
    /**
     * Add a background bar to a timeline.
     */
    _addScheduleBgData(data: ScheduleBgData): void;
    /**
     * Add a schedule bar element and bind pointer interactions.
     */
    private _addScheduleData;
    /**
     * Bind native Pointer Events for clicking, dragging, and resizing a schedule bar.
     */
    private _attachBarInteractions;
    /**
     * Bind native Pointer Events for resizing a schedule bar via its east or west handle.
     */
    private _attachResizeInteraction;
    /**
     * Find which timeline row index contains the given viewport Y coordinate.
     */
    private _findTimelineIndexByY;
    /**
     * Add a timeline row with header cells and initial schedules.
     */
    private _addRow;
    /**
     * Update the time label inside a schedule bar.
     */
    private _rewriteBarText;
    /**
     * Reposition overlapping bars vertically within a timeline row and update row height.
     */
    private _resetBarPosition;
    /**
     * Resize both data and main timeline rows to fit stacked schedule bars.
     */
    private _resizeRow;
    /**
     * Recalculate horizontal dimensions on container or window resize.
     */
    private _resizeWindow;
    /**
     * Move all schedules to the right of the specified time line cell.
     */
    _moveSchedules(timeline: TimelineKey, baseTimeLineCell: HTMLElement, moveWidth: number): void;
}
declare global {
    interface Window {
        TimeSchedule?: typeof TimeSchedule;
    }
}
