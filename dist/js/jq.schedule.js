(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? module.exports = factory() : typeof define === "function" && define.amd ? define([], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, global.TimeSchedule = factory());
})(this, function() {
	// src/ts/config.ts
	var CLASS_NAMES = {
		root: "jq-schedule",
		menu: "sc-menu",
		headerCell: "sc-header-cell",
		header: "sc-header",
		headerScroll: "sc-header-scroll",
		time: "sc-time",
		wrapper: "sc-wrapper",
		data: "sc-data",
		dataScroll: "sc-data-scroll",
		mainBox: "sc-main-box",
		mainScroll: "sc-main-scroll",
		main: "sc-main",
		timeline: "timeline",
		timelineTitle: "timeline-title",
		timelineSubtitle: "timeline-subtitle",
		timelineCell: "tl",
		bgBar: "sc-bg-bar",
		bar: "sc-bar",
		barHead: "head",
		barTime: "time",
		barText: "text",
		barDragging: "sc-bar-dragging",
		barResizing: "sc-bar-resizing",
		barResizeHandle: "sc-bar-resize-handle",
		barResizeE: "sc-bar-resize-e",
		barResizeW: "sc-bar-resize-w",
		draggableDisabled: "is-draggable-disabled",
		resizableDisabled: "is-resizable-disabled"
	};
	var DEFAULT_OPTIONS = {
		className: CLASS_NAMES.root,
		rows: {},
		startTime: "07:00",
		endTime: "19:30",
		widthTimeX: 25,
		widthTime: 600,
		timeLineY: 50,
		timeLineBorder: 1,
		timeBorder: 1,
		timeLinePaddingTop: 0,
		timeLinePaddingBottom: 0,
		headTimeBorder: 1,
		dataWidth: 160,
		verticalScrollbar: 0,
		bundleMoveWidth: 1,
		draggable: true,
		resizable: true,
		resizableLeft: false,
		onInitRow: null,
		onChange: null,
		onClick: null,
		onAppendRow: null,
		onAppendSchedule: null,
		onScheduleClick: null
	};
	// src/ts/lib.ts
	/**
	* Check whether a value is undefined.
	*/
	function isUndefined(value) {
		return typeof value === "undefined";
	}
	/**
	* Check whether a value is defined (not undefined).
	*/
	function isDefined(value) {
		return typeof value !== "undefined";
	}
	/**
	* Check whether a value is a string.
	*/
	function isString(value) {
		return typeof value === "string";
	}
	/**
	* Check whether a value is a finite number (not NaN).
	*/
	function isNumber(value) {
		return typeof value === "number" && !Number.isNaN(value);
	}
	/**
	* Resolve a target HTMLElement from a CSS selector string or element reference.
	*/
	function resolveElement(element) {
		const target = isString(element) ? document.querySelector(element) : element;
		if (!target || !(target instanceof HTMLElement)) throw new Error("TimeSchedule: target element was not found.");
		return target;
	}
	/**
	* Split space-separated CSS class names into a clean array.
	*/
	function splitClasses(className) {
		if (!isString(className) || !className) return [];
		return className.trim().split(/\s+/).filter(Boolean);
	}
	/**
	* Add space-separated CSS classes safely to an element.
	*/
	function addClasses(element, className) {
		const classes = splitClasses(className);
		for (let i = 0; i < classes.length; i++) element.classList.add(classes[i]);
	}
	/**
	* Remove space-separated CSS classes safely from an element.
	*/
	function removeClasses(element, className) {
		const classes = splitClasses(className);
		for (let i = 0; i < classes.length; i++) element.classList.remove(classes[i]);
	}
	/**
	* Convert a CSS class name into a class selector.
	*/
	function classSelector(name) {
		return `.${name}`;
	}
	/**
	* Format a numeric value as a CSS pixel string.
	*/
	function toPx(value) {
		return `${value}px`;
	}
	/**
	* Clamp a numeric value within [min, max].
	*/
	function clamp(value, min, max) {
		return Math.max(min, Math.min(value, max));
	}
	/**
	* Snap a numeric value to the nearest multiple of step.
	*/
	function snapToStep(value, step) {
		return Math.round(value / step) * step;
	}
	/**
	* Convert time string (HH:mm) to seconds.
	*/
	function calcStringTime(str) {
		const slice = String(str).split(":");
		return Number(slice[0]) * 60 * 60 + Number(slice[1]) * 60;
	}
	/**
	* Format seconds into time string (HH:mm).
	*/
	function formatTime(val) {
		const i1 = val % 3600;
		const h = "" + Math.floor(val / 36e3) + Math.floor(val / 3600 % 10);
		const i = "" + Math.floor(i1 / 600) + Math.floor(i1 / 60 % 10);
		return h + ":" + i;
	}
	return class TimeSchedule {
		static {
			this._instances = /* @__PURE__ */ new WeakMap();
		}
		/**
		* Convert time string (HH:mm) to seconds.
		*/
		static calcStringTime(str) {
			return calcStringTime(str);
		}
		/**
		* Format seconds into time string (HH:mm).
		*/
		static formatTime(val) {
			return formatTime(val);
		}
		constructor(element, options) {
			this._onScroll = null;
			this._onResize = null;
			this.element = resolveElement(element);
			const existing = TimeSchedule._instances.get(this.element);
			if (existing) existing.destroy();
			TimeSchedule._instances.set(this.element, this);
			this.setting = Object.assign({}, DEFAULT_OPTIONS, options || {});
			this.saveData = {
				tableStartTime: 0,
				tableEndTime: 0,
				schedule: [],
				timeline: {}
			};
			this._barMeta = /* @__PURE__ */ new WeakMap();
			this._timelineOrder = [];
			this._resizeObserver = null;
			this._init();
		}
		/**
		* Convert time string (HH:mm) to seconds.
		*/
		calcStringTime(str) {
			return TimeSchedule.calcStringTime(str);
		}
		/**
		* Format seconds into time string (HH:mm).
		*/
		formatTime(val) {
			return TimeSchedule.formatTime(val);
		}
		/**
		* Get all schedule items.
		*/
		scheduleData() {
			return this.saveData ? this.saveData.schedule : [];
		}
		/**
		* Get timeline data with grouped schedules.
		*/
		timelineData() {
			const data = [];
			const rowMap = {};
			const timelines = this.saveData.timeline;
			const schedules = this.saveData.schedule;
			for (let i = 0; i < this._timelineOrder.length; i++) {
				const key = String(this._timelineOrder[i]);
				const source = timelines[key];
				if (!source) continue;
				const row = {
					...source,
					schedule: []
				};
				data.push(row);
				rowMap[key] = row;
			}
			for (let i = 0; i < schedules.length; i++) {
				const d = schedules[i];
				if (isUndefined(d.timeline)) continue;
				const timelineKey = String(d.timeline);
				if (isUndefined(rowMap[timelineKey])) continue;
				rowMap[timelineKey].schedule.push(d);
			}
			return data;
		}
		/**
		* Clear all schedule bars while keeping timeline rows.
		*/
		resetData() {
			this.saveData.schedule = [];
			const bars = this.element.querySelectorAll(classSelector(CLASS_NAMES.bar));
			for (let i = 0; i < bars.length; i++) bars[i].remove();
			for (let idx = 0; idx < this._timelineOrder.length; idx++) {
				const key = String(this._timelineOrder[idx]);
				if (this.saveData.timeline[key]) this.saveData.timeline[key].schedule = [];
				this._resizeRow(idx, 0);
			}
			return this;
		}
		/**
		* Add a schedule bar to the specified timeline.
		*/
		addSchedule(timeline, data) {
			const start = data.start ?? this.formatTime(isNumber(data.startTime) ? data.startTime : 0);
			const end = data.end ?? this.formatTime(isNumber(data.endTime) ? data.endTime : 0);
			const d = {
				start,
				end,
				startTime: isNumber(data.startTime) ? data.startTime : this.calcStringTime(start),
				endTime: isNumber(data.endTime) ? data.endTime : this.calcStringTime(end),
				text: data.text,
				timeline
			};
			if (data.data) d.data = data.data;
			if (data.class) d.class = data.class;
			const timelineIndex = this._resolveTimelineIndex(timeline);
			if (timelineIndex >= 0) {
				this._addScheduleData(timelineIndex, d);
				this._resetBarPosition(timelineIndex);
			}
			return this;
		}
		/**
		* Add a timeline row.
		*/
		addRow(timeline, data) {
			this._addRow(timeline, data);
			return this;
		}
		/**
		* Clear all rows and schedule bars.
		*/
		resetRowData() {
			this.saveData.schedule = [];
			this.saveData.timeline = {};
			this._timelineOrder = [];
			const bars = this.element.querySelectorAll(classSelector(CLASS_NAMES.bar));
			for (let i = 0; i < bars.length; i++) bars[i].remove();
			const timelines = this.element.querySelectorAll(classSelector(CLASS_NAMES.timeline));
			for (let i = 0; i < timelines.length; i++) timelines[i].remove();
			this._data.style.height = toPx(0);
			return this;
		}
		/**
		* Replace all rows with new data.
		*/
		setRows(data) {
			this.resetRowData();
			for (const timeline in data) if (Object.prototype.hasOwnProperty.call(data, timeline)) this.addRow(timeline, data[timeline]);
			return this;
		}
		/**
		* Enable or disable dragging on schedule bars.
		*/
		setDraggable(enable) {
			const next = Boolean(enable);
			if (next !== this.setting.draggable) {
				this.setting.draggable = next;
				const bars = this.element.querySelectorAll(classSelector(CLASS_NAMES.bar));
				for (let i = 0; i < bars.length; i++) bars[i].classList.toggle(CLASS_NAMES.draggableDisabled, !next);
			}
			return this;
		}
		/**
		* Enable or disable resizing on schedule bars.
		*/
		setResizable(enable) {
			const next = Boolean(enable);
			if (next !== this.setting.resizable) {
				this.setting.resizable = next;
				const bars = this.element.querySelectorAll(classSelector(CLASS_NAMES.bar));
				for (let i = 0; i < bars.length; i++) bars[i].classList.toggle(CLASS_NAMES.resizableDisabled, !next);
			}
			return this;
		}
		/**
		* Destroy the instance, removing listeners and generated DOM nodes.
		*/
		destroy() {
			if (this._mainBox && this._onScroll) {
				this._mainBox.removeEventListener("scroll", this._onScroll);
				this._onScroll = null;
			}
			if (this._onResize) {
				window.removeEventListener("resize", this._onResize);
				this._onResize = null;
			}
			if (this._resizeObserver) {
				this._resizeObserver.disconnect();
				this._resizeObserver = null;
			}
			removeClasses(this.element, this.setting.className);
			this.element.replaceChildren();
			this.saveData = {
				tableStartTime: 0,
				tableEndTime: 0,
				schedule: [],
				timeline: {}
			};
			this._timelineOrder = [];
			if (TimeSchedule._instances.get(this.element) === this) TimeSchedule._instances.delete(this.element);
		}
		/**
		* Initialize DOM structure, listeners, and initial rows.
		*/
		_init() {
			const config = this.setting;
			let tableStartTime = this.calcStringTime(config.startTime);
			let tableEndTime = this.calcStringTime(config.endTime);
			tableStartTime -= tableStartTime % config.widthTime;
			tableEndTime -= tableEndTime % config.widthTime;
			this.saveData.tableStartTime = tableStartTime;
			this.saveData.tableEndTime = tableEndTime;
			const menu = document.createElement("div");
			menu.className = CLASS_NAMES.menu;
			const headerCell = document.createElement("div");
			headerCell.className = CLASS_NAMES.headerCell;
			const headerCellSpan = document.createElement("span");
			headerCellSpan.textContent = "\xA0";
			headerCell.appendChild(headerCellSpan);
			const header = document.createElement("div");
			header.className = CLASS_NAMES.header;
			const headerScroll = document.createElement("div");
			headerScroll.className = CLASS_NAMES.headerScroll;
			header.appendChild(headerScroll);
			menu.appendChild(headerCell);
			menu.appendChild(header);
			const wrapper = document.createElement("div");
			wrapper.className = CLASS_NAMES.wrapper;
			const dataEl = document.createElement("div");
			dataEl.className = CLASS_NAMES.data;
			const dataScroll = document.createElement("div");
			dataScroll.className = CLASS_NAMES.dataScroll;
			dataEl.appendChild(dataScroll);
			const mainBox = document.createElement("div");
			mainBox.className = CLASS_NAMES.mainBox;
			const mainScroll = document.createElement("div");
			mainScroll.className = CLASS_NAMES.mainScroll;
			const main = document.createElement("div");
			main.className = CLASS_NAMES.main;
			mainScroll.appendChild(main);
			mainBox.appendChild(mainScroll);
			wrapper.appendChild(dataEl);
			wrapper.appendChild(mainBox);
			this.element.appendChild(menu);
			this.element.appendChild(wrapper);
			addClasses(this.element, config.className);
			this._headerCell = headerCell;
			this._header = header;
			this._headerScroll = headerScroll;
			this._data = dataEl;
			this._dataScroll = dataScroll;
			this._mainBox = mainBox;
			this._mainScroll = mainScroll;
			this._main = main;
			this._onScroll = () => {
				this._dataScroll.style.top = toPx(-this._mainBox.scrollTop);
				this._headerScroll.style.left = toPx(-this._mainBox.scrollLeft);
			};
			this._mainBox.addEventListener("scroll", this._onScroll, { passive: true });
			let beforeTime = -1;
			for (let t = tableStartTime; t < tableEndTime; t += config.widthTime) if (beforeTime < 0 || Math.floor(beforeTime / 3600) !== Math.floor(t / 3600)) {
				const timeEl = document.createElement("div");
				timeEl.className = CLASS_NAMES.time;
				timeEl.textContent = this.formatTime(t);
				const nextHour = Math.ceil((t + config.widthTime) / 3600) * 3600;
				const cn = Math.min(nextHour, tableEndTime) - t;
				const cellNum = Math.floor(cn / config.widthTime);
				timeEl.style.width = toPx(cellNum * config.widthTimeX);
				this._headerScroll.appendChild(timeEl);
				beforeTime = t;
			}
			this._onResize = () => {
				this._resizeWindow();
			};
			window.addEventListener("resize", this._onResize);
			if (typeof ResizeObserver !== "undefined") {
				this._resizeObserver = new ResizeObserver(this._onResize);
				this._resizeObserver.observe(this.element);
			}
			this._resizeWindow();
			for (const key in config.rows) if (Object.prototype.hasOwnProperty.call(config.rows, key)) this._addRow(key, config.rows[key]);
		}
		/**
		* Get total timeline grid width in pixels.
		*/
		_getTotalWidth() {
			return Math.floor((this.saveData.tableEndTime - this.saveData.tableStartTime) / this.setting.widthTime) * this.setting.widthTimeX;
		}
		/**
		* Resolve a timeline key or numeric index into a DOM timeline index.
		*/
		_resolveTimelineIndex(timeline) {
			if (isUndefined(timeline)) return -1;
			const keyStr = String(timeline);
			for (let i = 0; i < this._timelineOrder.length; i++) if (String(this._timelineOrder[i]) === keyStr) return i;
			const num = Number(timeline);
			if (!Number.isNaN(num) && num >= 0 && num < this._timelineOrder.length) return num;
			return -1;
		}
		/**
		* Get number of existing schedules on a timeline.
		*/
		_getScheduleCount(timelineKey) {
			let num = 0;
			const target = String(timelineKey);
			for (let i = 0; i < this.saveData.schedule.length; i++) if (String(this.saveData.schedule[i].timeline) === target) num++;
			return num;
		}
		/**
		* Add a background bar to a timeline.
		*/
		_addScheduleBgData(data) {
			const setting = this.setting;
			const saveData = this.saveData;
			const timelineIndex = this._resolveTimelineIndex(data.timeline);
			const targetRow = this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline))[timelineIndex];
			if (!targetRow) return;
			const st = Math.ceil((data.startTime - saveData.tableStartTime) / setting.widthTime);
			const et = Math.floor((data.endTime - saveData.tableStartTime) / setting.widthTime);
			const bar = document.createElement("div");
			bar.className = CLASS_NAMES.bgBar;
			const textSpan = document.createElement("span");
			textSpan.className = CLASS_NAMES.barText;
			if (data.text) textSpan.textContent = data.text;
			bar.appendChild(textSpan);
			bar.style.left = toPx(st * setting.widthTimeX);
			bar.style.top = toPx(0);
			bar.style.width = toPx((et - st) * setting.widthTimeX);
			bar.style.height = toPx(targetRow.offsetHeight);
			if (data.class) addClasses(bar, data.class);
			targetRow.appendChild(bar);
		}
		/**
		* Add a schedule bar element and bind pointer interactions.
		*/
		_addScheduleData(timelineIndex, d) {
			const data = d;
			data.startTime = isNumber(data.startTime) ? data.startTime : this.calcStringTime(data.start);
			data.endTime = isNumber(data.endTime) ? data.endTime : this.calcStringTime(data.end);
			const setting = this.setting;
			const saveData = this.saveData;
			const st = Math.ceil((data.startTime - saveData.tableStartTime) / setting.widthTime);
			const et = Math.floor((data.endTime - saveData.tableStartTime) / setting.widthTime);
			const bar = document.createElement("div");
			bar.className = CLASS_NAMES.bar;
			const head = document.createElement("span");
			head.className = CLASS_NAMES.barHead;
			const timeSpan = document.createElement("span");
			timeSpan.className = CLASS_NAMES.barTime;
			timeSpan.textContent = this.formatTime(data.startTime) + "-" + this.formatTime(data.endTime);
			head.appendChild(timeSpan);
			const textSpan = document.createElement("span");
			textSpan.className = CLASS_NAMES.barText;
			if (data.text) textSpan.textContent = data.text;
			bar.appendChild(head);
			bar.appendChild(textSpan);
			const rightHandle = document.createElement("span");
			rightHandle.className = `${CLASS_NAMES.barResizeHandle} ${CLASS_NAMES.barResizeE}`;
			rightHandle.dataset.resize = "e";
			bar.appendChild(rightHandle);
			if (setting.resizableLeft) {
				const leftHandle = document.createElement("span");
				leftHandle.className = `${CLASS_NAMES.barResizeHandle} ${CLASS_NAMES.barResizeW}`;
				leftHandle.dataset.resize = "w";
				bar.appendChild(leftHandle);
			}
			const snum = this._getScheduleCount(data.timeline);
			bar.style.left = toPx(st * setting.widthTimeX);
			bar.style.top = toPx(snum * setting.timeLineY + setting.timeLinePaddingTop);
			bar.style.width = toPx((et - st) * setting.widthTimeX);
			bar.style.height = toPx(setting.timeLineY);
			if (data.class) addClasses(bar, data.class);
			if (!setting.draggable) bar.classList.add(CLASS_NAMES.draggableDisabled);
			if (!setting.resizable) bar.classList.add(CLASS_NAMES.resizableDisabled);
			const rowEl = this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline))[timelineIndex];
			if (rowEl) rowEl.appendChild(bar);
			saveData.schedule.push(data);
			const key = saveData.schedule.length - 1;
			this._barMeta.set(bar, { key });
			if (setting.onAppendSchedule) setting.onAppendSchedule.call(this, bar, data);
			this._attachBarInteractions(bar);
			return key;
		}
		/**
		* Bind native Pointer Events for clicking, dragging, and resizing a schedule bar.
		*/
		_attachBarInteractions(bar) {
			const handles = bar.querySelectorAll(classSelector(CLASS_NAMES.barResizeHandle));
			for (let i = 0; i < handles.length; i++) this._attachResizeInteraction(bar, handles[i]);
			let dragState = null;
			const onDragMove = (event) => {
				if (!dragState || event.pointerId !== dragState.pointerId) return;
				if (!this.setting.draggable) return;
				const dx = event.clientX - dragState.startClientX;
				const dy = event.clientY - dragState.startClientY;
				if (!dragState.isDragging) {
					if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
					dragState.isDragging = true;
					bar.classList.add(CLASS_NAMES.barDragging);
				}
				const step = this.setting.widthTimeX;
				const clampedLeft = clamp(snapToStep(dragState.initialLeft + dx, step), 0, dragState.maxLeft);
				const clampedTop = clamp(dragState.initialTop + dy, dragState.minTop, dragState.maxTop);
				bar.style.left = toPx(clampedLeft);
				bar.style.top = toPx(clampedTop);
				const meta = this._barMeta.get(bar);
				const scheduleItem = meta ? this.saveData.schedule[meta.key] : null;
				if (scheduleItem) this._rewriteBarText(bar, scheduleItem, clampedLeft);
			};
			const onDragEnd = (event) => {
				finishDrag(event, false);
			};
			const onDragCancel = (event) => {
				finishDrag(event, true);
			};
			const unbindDragListeners = () => {
				window.removeEventListener("pointermove", onDragMove);
				window.removeEventListener("pointerup", onDragEnd);
				window.removeEventListener("pointercancel", onDragCancel);
			};
			const finishDrag = (event, cancelled) => {
				if (!dragState || event.pointerId !== dragState.pointerId) return;
				const state = dragState;
				dragState = null;
				unbindDragListeners();
				bar.classList.remove(CLASS_NAMES.barDragging);
				const meta = this._barMeta.get(bar);
				const scKey = meta ? meta.key : -1;
				const scheduleItem = this.saveData.schedule[scKey];
				if (!state.isDragging) {
					if (!cancelled && this.setting.onClick && scheduleItem) this.setting.onClick.call(this, bar, scheduleItem);
					return;
				}
				if (cancelled) {
					bar.style.left = toPx(state.initialLeft);
					bar.style.top = toPx(state.initialTop);
					if (scheduleItem) this._rewriteBarText(bar, scheduleItem);
					return;
				}
				const timelineEls = Array.from(this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline)));
				const targetIndex = this._findTimelineIndexByY(timelineEls, event.clientY, state.startTimelineIndex);
				const oldTimelineIndex = state.startTimelineIndex;
				const targetTimelineEl = timelineEls[targetIndex];
				if (targetTimelineEl && targetTimelineEl !== state.startTimelineEl) targetTimelineEl.appendChild(bar);
				if (scheduleItem) {
					if (targetIndex >= 0 && isDefined(this._timelineOrder[targetIndex])) scheduleItem.timeline = this._timelineOrder[targetIndex];
					const x = bar.offsetLeft;
					const duration = scheduleItem.endTime - scheduleItem.startTime;
					const start = this.saveData.tableStartTime + Math.round(x / this.setting.widthTimeX) * this.setting.widthTime;
					const end = start + duration;
					scheduleItem.start = this.formatTime(start);
					scheduleItem.end = this.formatTime(end);
					scheduleItem.startTime = start;
					scheduleItem.endTime = end;
					this._resetBarPosition(oldTimelineIndex);
					if (targetIndex !== oldTimelineIndex && targetIndex >= 0) this._resetBarPosition(targetIndex);
					this._rewriteBarText(bar, scheduleItem);
					if (this.setting.onChange) this.setting.onChange.call(this, bar, scheduleItem);
				}
			};
			bar.addEventListener("dragstart", (event) => {
				event.preventDefault();
			});
			bar.addEventListener("pointerdown", (event) => {
				if (event.button !== 0) return;
				const target = event.target;
				if (target && target.closest(classSelector(CLASS_NAMES.barResizeHandle))) return;
				if (dragState) {
					unbindDragListeners();
					dragState = null;
				}
				if (!this.setting.draggable) {
					dragState = {
						pointerId: event.pointerId,
						startClientX: event.clientX,
						startClientY: event.clientY,
						initialLeft: 0,
						initialTop: 0,
						maxLeft: 0,
						minTop: 0,
						maxTop: 0,
						startTimelineEl: null,
						startTimelineIndex: -1,
						isDragging: false
					};
					window.addEventListener("pointerup", onDragEnd);
					window.addEventListener("pointercancel", onDragCancel);
					return;
				}
				const timelineEls = Array.from(this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline)));
				const startTimelineEl = bar.closest(classSelector(CLASS_NAMES.timeline));
				const startTimelineIndex = startTimelineEl ? timelineEls.indexOf(startTimelineEl) : -1;
				const startTimelineRect = startTimelineEl ? startTimelineEl.getBoundingClientRect() : null;
				const mainRect = this._main.getBoundingClientRect();
				dragState = {
					pointerId: event.pointerId,
					startClientX: event.clientX,
					startClientY: event.clientY,
					initialLeft: bar.offsetLeft,
					initialTop: bar.offsetTop,
					maxLeft: Math.max(0, this._getTotalWidth() - bar.offsetWidth),
					minTop: startTimelineRect ? mainRect.top - startTimelineRect.top : 0,
					maxTop: startTimelineRect ? mainRect.bottom - startTimelineRect.top - bar.offsetHeight : 0,
					startTimelineEl,
					startTimelineIndex,
					isDragging: false
				};
				window.addEventListener("pointermove", onDragMove);
				window.addEventListener("pointerup", onDragEnd);
				window.addEventListener("pointercancel", onDragCancel);
			});
		}
		/**
		* Bind native Pointer Events for resizing a schedule bar via its east or west handle.
		*/
		_attachResizeInteraction(bar, handle) {
			const direction = handle.dataset.resize === "w" ? "w" : "e";
			let resizeState = null;
			const updatePreviewTime = (leftPx, widthPx) => {
				const start = this.saveData.tableStartTime + Math.round(leftPx / this.setting.widthTimeX) * this.setting.widthTime;
				const end = this.saveData.tableStartTime + Math.round((leftPx + widthPx) / this.setting.widthTimeX) * this.setting.widthTime;
				const timeEl = bar.querySelector(classSelector(CLASS_NAMES.barTime));
				if (timeEl) timeEl.textContent = this.formatTime(start) + "-" + this.formatTime(end);
			};
			const onResizeMove = (event) => {
				if (!resizeState || event.pointerId !== resizeState.pointerId) return;
				const step = this.setting.widthTimeX;
				const minWidth = step;
				const dx = event.clientX - resizeState.startClientX;
				if (direction === "e") {
					const maxWidth = Math.max(minWidth, resizeState.totalWidth - resizeState.initialLeft);
					const newWidth = clamp(snapToStep(resizeState.initialWidth + dx, step), minWidth, maxWidth);
					bar.style.width = toPx(newWidth);
					updatePreviewTime(resizeState.initialLeft, newWidth);
				} else {
					const rightEdge = resizeState.initialLeft + resizeState.initialWidth;
					const maxLeft = Math.max(0, rightEdge - minWidth);
					const newLeft = clamp(snapToStep(resizeState.initialLeft + dx, step), 0, maxLeft);
					const newWidth = rightEdge - newLeft;
					bar.style.left = toPx(newLeft);
					bar.style.width = toPx(newWidth);
					updatePreviewTime(newLeft, newWidth);
				}
			};
			const onResizeEnd = (event) => {
				finishResize(event, false);
			};
			const onResizeCancel = (event) => {
				finishResize(event, true);
			};
			const unbindResizeListeners = () => {
				window.removeEventListener("pointermove", onResizeMove);
				window.removeEventListener("pointerup", onResizeEnd);
				window.removeEventListener("pointercancel", onResizeCancel);
			};
			const finishResize = (event, cancelled) => {
				if (!resizeState || event.pointerId !== resizeState.pointerId) return;
				const state = resizeState;
				resizeState = null;
				unbindResizeListeners();
				bar.classList.remove(CLASS_NAMES.barResizing);
				const meta = this._barMeta.get(bar);
				const scheduleItem = meta ? this.saveData.schedule[meta.key] : null;
				if (cancelled) {
					bar.style.left = toPx(state.initialLeft);
					bar.style.width = toPx(state.initialWidth);
					if (scheduleItem) this._rewriteBarText(bar, scheduleItem);
					return;
				}
				if (!scheduleItem) return;
				const x = bar.offsetLeft;
				const w = bar.offsetWidth;
				const start = this.saveData.tableStartTime + Math.round(x / this.setting.widthTimeX) * this.setting.widthTime;
				const end = this.saveData.tableStartTime + Math.round((x + w) / this.setting.widthTimeX) * this.setting.widthTime;
				scheduleItem.start = this.formatTime(start);
				scheduleItem.end = this.formatTime(end);
				scheduleItem.startTime = start;
				scheduleItem.endTime = end;
				const timelineIndex = this._resolveTimelineIndex(scheduleItem.timeline);
				if (timelineIndex >= 0) this._resetBarPosition(timelineIndex);
				this._rewriteBarText(bar, scheduleItem);
				if (this.setting.onChange) this.setting.onChange.call(this, bar, scheduleItem);
			};
			handle.addEventListener("pointerdown", (event) => {
				if (event.button !== 0 || !this.setting.resizable) return;
				event.stopPropagation();
				if (resizeState) {
					unbindResizeListeners();
					resizeState = null;
				}
				resizeState = {
					pointerId: event.pointerId,
					startClientX: event.clientX,
					initialLeft: bar.offsetLeft,
					initialWidth: bar.offsetWidth,
					totalWidth: this._getTotalWidth()
				};
				bar.classList.add(CLASS_NAMES.barResizing);
				window.addEventListener("pointermove", onResizeMove);
				window.addEventListener("pointerup", onResizeEnd);
				window.addEventListener("pointercancel", onResizeCancel);
			});
		}
		/**
		* Find which timeline row index contains the given viewport Y coordinate.
		*/
		_findTimelineIndexByY(timelineEls, clientY, fallbackIndex) {
			if (!timelineEls.length) return fallbackIndex;
			for (let i = 0; i < timelineEls.length; i++) {
				const rect = timelineEls[i].getBoundingClientRect();
				if (clientY >= rect.top && clientY <= rect.bottom) return i;
			}
			if (clientY < timelineEls[0].getBoundingClientRect().top) return 0;
			return timelineEls.length - 1;
		}
		/**
		* Add a timeline row with header cells and initial schedules.
		*/
		_addRow(timeline, row) {
			const setting = this.setting;
			const saveData = this.saveData;
			const timelineKey = String(timeline);
			const id = this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline)).length;
			const dataRow = document.createElement("div");
			dataRow.className = CLASS_NAMES.timeline;
			if (row.title) {
				const titleSpan = document.createElement("span");
				titleSpan.className = CLASS_NAMES.timelineTitle;
				titleSpan.textContent = row.title;
				dataRow.appendChild(titleSpan);
			}
			if (row.subtitle) {
				const subtitleSpan = document.createElement("span");
				subtitleSpan.className = CLASS_NAMES.timelineSubtitle;
				subtitleSpan.textContent = row.subtitle;
				dataRow.appendChild(subtitleSpan);
			}
			if (setting.onInitRow) setting.onInitRow.call(this, dataRow, row);
			this._dataScroll.appendChild(dataRow);
			const timelineRow = document.createElement("div");
			timelineRow.className = CLASS_NAMES.timeline;
			timelineRow.dataset.timelineKey = timelineKey;
			for (let t = saveData.tableStartTime; t < saveData.tableEndTime; t += setting.widthTime) {
				const tl = document.createElement("div");
				tl.className = CLASS_NAMES.timelineCell;
				tl.style.width = toPx(setting.widthTimeX);
				const formattedTime = this.formatTime(t);
				tl.dataset.time = formattedTime;
				tl.dataset.timeline = timelineKey;
				const handleCellClick = () => {
					if (setting.onScheduleClick) setting.onScheduleClick.call(this, tl, formattedTime, timeline, saveData.timeline[timelineKey]);
				};
				tl.addEventListener("click", handleCellClick);
				tl.addEventListener("contextmenu", (event) => {
					event.preventDefault();
					handleCellClick();
				});
				timelineRow.appendChild(tl);
			}
			this._main.appendChild(timelineRow);
			saveData.timeline[timelineKey] = row;
			this._timelineOrder.push(timeline);
			if (row.class && row.class !== "") {
				addClasses(dataRow, row.class);
				addClasses(timelineRow, row.class);
			}
			if (row.schedule) for (let i = 0; i < row.schedule.length; i++) {
				const bdata = row.schedule[i];
				const s = bdata.start ?? this.formatTime(isNumber(bdata.startTime) ? bdata.startTime : 0);
				const e = bdata.end ?? this.formatTime(isNumber(bdata.endTime) ? bdata.endTime : 0);
				const data = {
					start: s,
					end: e,
					startTime: isNumber(bdata.startTime) ? bdata.startTime : this.calcStringTime(s),
					endTime: isNumber(bdata.endTime) ? bdata.endTime : this.calcStringTime(e),
					timeline,
					data: bdata.data ? bdata.data : {}
				};
				if (bdata.text) data.text = bdata.text;
				if (bdata.class) data.class = bdata.class;
				this._addScheduleData(id, data);
			}
			this._resetBarPosition(id);
			if (setting.onAppendRow) {
				const bars = timelineRow.querySelectorAll(classSelector(CLASS_NAMES.bar));
				for (let i = 0; i < bars.length; i++) {
					const meta = this._barMeta.get(bars[i]);
					if (meta) setting.onAppendRow.call(this, bars[i], saveData.schedule[meta.key]);
				}
			}
		}
		/**
		* Update the time label inside a schedule bar.
		*/
		_rewriteBarText(node, data, leftPx) {
			const setting = this.setting;
			const saveData = this.saveData;
			const x = isNumber(leftPx) ? leftPx : node.offsetLeft;
			const start = saveData.tableStartTime + Math.round(x / setting.widthTimeX) * setting.widthTime;
			const end = start + (data.endTime - data.startTime);
			const timeEl = node.querySelector(classSelector(CLASS_NAMES.barTime));
			if (timeEl) timeEl.textContent = this.formatTime(start) + "-" + this.formatTime(end);
		}
		/**
		* Reposition overlapping bars vertically within a timeline row and update row height.
		*/
		_resetBarPosition(n) {
			const setting = this.setting;
			const targetRow = this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline))[n];
			if (!targetRow) return;
			const barList = targetRow.querySelectorAll(classSelector(CLASS_NAMES.bar));
			const codes = [];
			const check = [];
			for (let i = 0; i < barList.length; i++) codes.push({
				code: i,
				x: barList[i].offsetLeft
			});
			codes.sort((a, b) => a.x - b.x);
			for (let i = 0; i < codes.length; i++) {
				const c1 = codes[i].code;
				const e1El = barList[c1];
				let h = 0;
				for (h = 0; h < check.length; h++) {
					let next = false;
					for (let j = 0; j < check[h].length; j++) {
						const e2El = barList[check[h][j]];
						const s1 = e1El.offsetLeft;
						const e1 = s1 + e1El.offsetWidth;
						const s2 = e2El.offsetLeft;
						if (s1 < s2 + e2El.offsetWidth && e1 > s2) {
							next = true;
							break;
						}
					}
					if (!next) break;
				}
				if (!check[h]) check[h] = [];
				e1El.style.top = toPx(h * setting.timeLineY + setting.timeLinePaddingTop);
				check[h].push(c1);
			}
			this._resizeRow(n, check.length);
		}
		/**
		* Resize both data and main timeline rows to fit stacked schedule bars.
		*/
		_resizeRow(n, height) {
			const setting = this.setting;
			const rowHeight = Math.max(height, 1) * setting.timeLineY + setting.timeLineBorder + setting.timeLinePaddingTop + setting.timeLinePaddingBottom;
			const dataRows = this._data.querySelectorAll(classSelector(CLASS_NAMES.timeline));
			const mainRows = this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline));
			if (dataRows[n]) dataRows[n].style.height = toPx(rowHeight);
			if (mainRows[n]) {
				mainRows[n].style.height = toPx(rowHeight);
				const bgBars = mainRows[n].querySelectorAll(classSelector(CLASS_NAMES.bgBar));
				for (let i = 0; i < bgBars.length; i++) bgBars[i].style.height = toPx(rowHeight);
			}
			this._data.style.height = "";
			this._data.style.height = toPx(this._mainBox.offsetHeight);
		}
		/**
		* Recalculate horizontal dimensions on container or window resize.
		*/
		_resizeWindow() {
			const setting = this.setting;
			const scWidth = this.element.clientWidth;
			const scMainWidth = Math.max(0, scWidth - setting.dataWidth - setting.verticalScrollbar);
			const totalGridWidth = this._getTotalWidth();
			this._headerCell.style.width = toPx(setting.dataWidth);
			this._data.style.width = toPx(setting.dataWidth);
			this._dataScroll.style.width = toPx(setting.dataWidth);
			this._header.style.width = toPx(scMainWidth);
			this._mainBox.style.width = toPx(scMainWidth);
			this._headerScroll.style.width = toPx(totalGridWidth);
			this._mainScroll.style.width = toPx(totalGridWidth);
		}
		/**
		* Move all schedules to the right of the specified time line cell.
		*/
		_moveSchedules(timeline, baseTimeLineCell, moveWidth) {
			const setting = this.setting;
			const saveData = this.saveData;
			const timelineIndex = this._resolveTimelineIndex(timeline);
			const targetRow = this._main.querySelectorAll(classSelector(CLASS_NAMES.timeline))[timelineIndex];
			if (!targetRow) return;
			const barList = targetRow.querySelectorAll(classSelector(CLASS_NAMES.bar));
			const baseLeft = baseTimeLineCell.offsetLeft;
			const totalGridWidth = this._getTotalWidth();
			for (let i = 0; i < barList.length; i++) {
				const bar = barList[i];
				if (baseLeft <= bar.offsetLeft) {
					const v1 = bar.offsetLeft + setting.widthTimeX * moveWidth;
					const v2 = totalGridWidth - bar.offsetWidth;
					bar.style.left = toPx(clamp(v1, 0, v2));
					const meta = this._barMeta.get(bar);
					const scheduleItem = meta ? saveData.schedule[meta.key] : null;
					if (scheduleItem) {
						const start = saveData.tableStartTime + Math.round(bar.offsetLeft / setting.widthTimeX) * setting.widthTime;
						const end = start + (scheduleItem.endTime - scheduleItem.startTime);
						scheduleItem.start = this.formatTime(start);
						scheduleItem.end = this.formatTime(end);
						scheduleItem.startTime = start;
						scheduleItem.endTime = end;
						this._rewriteBarText(bar, scheduleItem);
						if (setting.onChange) setting.onChange.call(this, bar, scheduleItem);
					}
				}
			}
			this._resetBarPosition(timelineIndex);
		}
	};
});
