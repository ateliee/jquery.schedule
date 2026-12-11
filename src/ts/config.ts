import type { ResolvedOptions } from './types';

export const CLASS_NAMES = {
    root: 'jq-schedule',
    menu: 'sc-menu',
    headerCell: 'sc-header-cell',
    header: 'sc-header',
    headerScroll: 'sc-header-scroll',
    time: 'sc-time',
    wrapper: 'sc-wrapper',
    data: 'sc-data',
    dataScroll: 'sc-data-scroll',
    mainBox: 'sc-main-box',
    mainScroll: 'sc-main-scroll',
    main: 'sc-main',
    timeline: 'timeline',
    timelineTitle: 'timeline-title',
    timelineSubtitle: 'timeline-subtitle',
    timelineCell: 'tl',
    bgBar: 'sc-bg-bar',
    bar: 'sc-bar',
    barHead: 'head',
    barTime: 'time',
    barText: 'text',
    barDragging: 'sc-bar-dragging',
    barResizing: 'sc-bar-resizing',
    barResizeHandle: 'sc-bar-resize-handle',
    barResizeE: 'sc-bar-resize-e',
    barResizeW: 'sc-bar-resize-w',
    draggableDisabled: 'is-draggable-disabled',
    resizableDisabled: 'is-resizable-disabled'
} as const;

export type ClassNameKey = keyof typeof CLASS_NAMES;

export const DRAG_THRESHOLD = 4;

export const DEFAULT_OPTIONS: ResolvedOptions = {
    className: CLASS_NAMES.root,
    rows: {},
    startTime: '07:00',
    endTime: '19:30',
    widthTimeX: 25, // width per cell (px)
    widthTime: 600, // time step per cell (seconds)
    timeLineY: 50, // timeline height (px)
    timeLineBorder: 1, // timeline height border
    timeBorder: 1, // border width
    timeLinePaddingTop: 0,
    timeLinePaddingBottom: 0,
    headTimeBorder: 1, // time border width
    dataWidth: 160, // data column width
    verticalScrollbar: 0, // vertical scrollbar width
    bundleMoveWidth: 1, // width to move all schedules to the right of the clicked time cell
    draggable: true,
    resizable: true,
    resizableLeft: false,
    // callbacks
    onInitRow: null,
    onChange: null,
    onClick: null,
    onAppendRow: null,
    onAppendSchedule: null,
    onScheduleClick: null
};
