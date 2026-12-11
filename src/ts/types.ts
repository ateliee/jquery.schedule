export type TimelineKey = number | string;

export interface TimeScheduleInstance {
    readonly element: HTMLElement;
    calcStringTime(str: string): number;
    formatTime(val: number): string;
    scheduleData(): ScheduleData[];
    timelineData(): TimelineRowData[];
    resetData(): this;
    addSchedule(timeline: TimelineKey, data: ScheduleInput): this;
    addRow(timeline: TimelineKey, data: RowData): this;
    resetRowData(): this;
    setRows(data: Record<string, RowData>): this;
    setDraggable(enable: boolean): this;
    setResizable(enable: boolean): this;
    destroy(): void;
    _addScheduleBgData(data: ScheduleBgData): void;
    _moveSchedules(timeline: TimelineKey, baseTimeLineCell: HTMLElement, moveWidth: number): void;
}

export interface ScheduleInput {
    start?: string;
    end?: string;
    startTime?: number;
    endTime?: number;
    text?: string;
    class?: string;
    data?: Record<string, unknown>;
}

export interface ScheduleData {
    start: string;
    end: string;
    startTime: number;
    endTime: number;
    text?: string;
    class?: string;
    timeline?: TimelineKey;
    data?: Record<string, unknown>;
}

export interface ScheduleBgData {
    startTime: number;
    endTime: number;
    timeline: TimelineKey;
    text?: string;
    class?: string;
}

export interface RowData {
    title?: string;
    subtitle?: string;
    class?: string;
    schedule?: ScheduleInput[];
}

export interface TimelineRowData extends Omit<RowData, 'schedule'> {
    schedule: ScheduleData[];
}

export interface TimeScheduleOptions {
    className?: string;
    rows?: Record<string, RowData>;
    startTime?: string;
    endTime?: string;
    widthTimeX?: number;
    widthTime?: number;
    timeLineY?: number;
    timeLineBorder?: number;
    timeBorder?: number;
    timeLinePaddingTop?: number;
    timeLinePaddingBottom?: number;
    headTimeBorder?: number;
    dataWidth?: number;
    verticalScrollbar?: number;
    bundleMoveWidth?: number;
    draggable?: boolean;
    resizable?: boolean;
    resizableLeft?: boolean;
    onInitRow?: ((this: TimeScheduleInstance, node: HTMLElement, data: RowData) => void) | null;
    onChange?: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onClick?: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onAppendRow?: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onAppendSchedule?: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onScheduleClick?: ((this: TimeScheduleInstance, node: HTMLElement, time: string, timeline: TimelineKey, row: RowData) => void) | null;
}

export interface ResolvedOptions {
    className: string;
    rows: Record<string, RowData>;
    startTime: string;
    endTime: string;
    widthTimeX: number;
    widthTime: number;
    timeLineY: number;
    timeLineBorder: number;
    timeBorder: number;
    timeLinePaddingTop: number;
    timeLinePaddingBottom: number;
    headTimeBorder: number;
    dataWidth: number;
    verticalScrollbar: number;
    bundleMoveWidth: number;
    draggable: boolean;
    resizable: boolean;
    resizableLeft: boolean;
    onInitRow: ((this: TimeScheduleInstance, node: HTMLElement, data: RowData) => void) | null;
    onChange: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onClick: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onAppendRow: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onAppendSchedule: ((this: TimeScheduleInstance, node: HTMLElement, data: ScheduleData) => void) | null;
    onScheduleClick: ((this: TimeScheduleInstance, node: HTMLElement, time: string, timeline: TimelineKey, row: RowData) => void) | null;
}

export interface SaveData {
    tableStartTime: number;
    tableEndTime: number;
    schedule: ScheduleData[];
    timeline: Record<string, RowData>;
}

export interface BarMeta {
    key: number;
}

export interface DragState {
    pointerId: number;
    startClientX: number;
    startClientY: number;
    initialLeft: number;
    initialTop: number;
    maxLeft: number;
    minTop: number;
    maxTop: number;
    startTimelineEl: HTMLElement | null;
    startTimelineIndex: number;
    isDragging: boolean;
}

export interface ResizeState {
    pointerId: number;
    startClientX: number;
    initialLeft: number;
    initialWidth: number;
    totalWidth: number;
}
