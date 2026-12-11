jq.Schedule
===============

[![npm version](https://badge.fury.io/js/@ateliee%2Fjq.schedule.svg)](https://badge.fury.io/js/@ateliee%2Fjq.schedule)
[![CI](https://github.com/ateliee/jq.schedule/workflows/CI/badge.svg)](https://github.com/ateliee/jq.schedule/actions)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

![](docs/img/preview.png)

Vanilla JavaScript and HTML schedule calendar (zero runtime dependencies — no jQuery or jQuery UI required since v5.0.0).

* Drag and Drop Support (Pointer Events — mouse & touch)
* Resize Schedule (left & right handles)
* Dynamic Row & Schedule Updates

## Install

### npm
```bash
npm install @ateliee/jq.schedule
```

## Demo

[Try Demo](https://ateliee.github.io/jq.schedule/demo/)

## How to use

### Browser (`<script>` tag)

Append stylesheet to `<head>`:
```html
<link rel="stylesheet" type="text/css" href="./dist/css/style.min.css" />
```

Insert container and script in `<body>`:
```html
<div id="schedule"></div>
<script type="text/javascript" src="./dist/js/jq.schedule.min.js"></script>
<script type="text/javascript">
    document.addEventListener('DOMContentLoaded', function () {
        const sc = new TimeSchedule('#schedule', {
            startTime: '07:00', // schedule start time(HH:ii)
            endTime: '21:00',   // schedule end time(HH:ii)
            widthTime: 60 * 10, // cell timestamp example 10 minutes
            timeLineY: 60,      // height(px)
            verticalScrollbar: 20, // scrollbar (px)
            timeLineBorder: 2,  // border(top and bottom)
            bundleMoveWidth: 6, // width to move all schedules to the right of the clicked time line cell
            rows: {
                '0': {
                    title: 'Title Area',
                    subtitle: 'Description',
                    schedule: [
                        {
                            start: '09:00',
                            end: '12:00',
                            text: 'Text Area',
                            data: {}
                        },
                        {
                            start: '11:00',
                            end: '14:00',
                            text: 'Text Area',
                            data: {}
                        }
                    ]
                },
                '1': {
                    title: 'Title Area',
                    schedule: [
                        {
                            start: '16:00',
                            end: '17:00',
                            text: 'Text Area',
                            data: {}
                        }
                    ]
                }
            },
            onChange: function (node, data) {
                addLog('onChange', data);
            },
            onInitRow: function (node, data) {
                addLog('onInitRow', data);
            },
            onClick: function (node, data) {
                addLog('onClick', data);
            },
            onAppendRow: function (node, data) {
                addLog('onAppendRow', data);
            },
            onAppendSchedule: function (node, data) {
                addLog('onAppendSchedule', data);
            },
            onScheduleClick: function (node, time, timeline) {
                addLog('onScheduleClick', time + ' ' + timeline);
            }
        });
    });
</script>
```

### Module bundler (ES Modules / CommonJS)

```js
import TimeSchedule from '@ateliee/jq.schedule';
import '@ateliee/jq.schedule/dist/css/style.min.css';

const sc = new TimeSchedule(document.getElementById('schedule'), {
    startTime: '07:00',
    endTime: '21:00',
    rows: { /* ... */ }
});
```

## Migration from v4 to v5

v5.0.0 removes `jquery` and `jquery-ui` completely and introduces the `TimeSchedule` class:

- **Initialization**: `$('#schedule').timeSchedule(options)` → `new TimeSchedule('#schedule', options)`
- **Methods**: `$sc.timeSchedule('methodName', ...args)` → `sc.methodName(...args)`
- **Callbacks**: `node` argument is now a native `HTMLElement` instead of a jQuery object, and `this` refers to the `TimeSchedule` instance.
- **CSS**: jQuery UI classes (`.ui-draggable-*`, `.ui-resizable-*`, `.ui-state-disabled`) are replaced by `.sc-bar-dragging`, `.sc-bar-resizing`, `.sc-bar-resize-handle`, `.is-draggable-disabled`, and `.is-resizable-disabled` (all internal `.sc_*` classes use kebab-case `.sc-*` in v5).

## Options

### Parameters

|Key|Value|Description|
|---|------|----------|
|className|jq-schedule|add element class (default `jq-schedule`)|
|startTime|07:00|schedule start time (HH:ii)|
|endTime|21:00|schedule end time (HH:ii)|
|widthTime|600|cell timestamp in seconds (example: 10 minutes)|
|timeLineY|60|height (px)|
|verticalScrollbar|20|scrollbar (px)|
|timeLineBorder|2|border (top and bottom)|
|bundleMoveWidth|6|width to move all schedules to the right of the clicked time line cell|
|rows|{object}|schedule data|
|draggable|{boolean}|enable draggable (default `true`)|
|resizable|{boolean}|enable resizable (default `true`)|
|resizableLeft|{boolean}|enable left handle resizable (default `false`)|

### Schedule Data

|Key|Type|Description|
|---|----|-----|
|title|string|Schedule Row Title|
|subtitle|string|Schedule Row Description|
|schedule|object[]|schedule row array|

### Schedule Data in Object

|Key|Type|Description|
|---|----|-----|
|start|string|HH:ii|
|end|string|HH:ii|
|text|string|Bar Title|
|data|object|bind data|

### Callback Methods

#### onChange(node: HTMLElement, data: Object)
on change schedule bar callback

#### onInitRow(node: HTMLElement, data: Object)
initialize row data

#### onClick(node: HTMLElement, data: Object)
on click bar callback

#### onAppendRow(node: HTMLElement, data: Object)
on add schedule row callback

#### onAppendSchedule(node: HTMLElement, data: Object)
on add schedule bar callback

#### onScheduleClick(node: HTMLElement, time: string, timeline: number \| string, row: Object)
on click schedule row cell callback

### Methods

#### get row data
```js
const data = sc.timelineData();
```

#### get schedule data
```js
const data = sc.scheduleData();
```

#### clear all data
```js
sc.resetData();
```

#### clear all data and rows
```js
sc.resetRowData();
```

#### replace all rows
```js
sc.setRows(rowsData);
```

#### add row
```js
sc.addRow(timeline, {
    title: 'Title Area',
    schedule: [
        {
            start: '09:00',
            end: '12:00',
            text: 'Text Area',
            data: {}
        }
    ]
});
```

#### add schedule
```js
sc.addSchedule(timeline, {
    start: start,
    end: end,
    text: 'Insert Schedule',
    data: {}
});
```

#### switch setting
```js
sc.setDraggable(true); // or false
```
```js
sc.setResizable(true); // or false
```

#### destroy instance
```js
sc.destroy();
```

## For Development

### Local (Node.js)

run dev server
```bash
npm run serve
```

### Docker Compose / Make

start dev server
```bash
make up
```

stop dev server
```bash
make down
```

other commands
```bash
make build          # Build Docker image
make install        # Install npm dependencies
make logs           # Follow container logs
make shell          # Access container shell
make test           # Run tests (typecheck, eslint, stylelint, unit)
make lint-fix       # Fix ESLint issues
make stylelint-fix  # Fix Stylelint issues
make npm-build      # Build distribution files (dist/)
```

dev URL: http://localhost:3000/demo/
