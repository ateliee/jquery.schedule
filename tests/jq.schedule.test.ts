import { beforeEach, describe, expect, it, vi } from 'vitest';
import TimeSchedule from '../src/ts/jq.schedule';

describe('TimeSchedule', () => {
    let container: HTMLDivElement;

    beforeEach(() => {
        document.body.innerHTML = '<div id="schedule"></div>';
        container = document.getElementById('schedule') as HTMLDivElement;
    });

    it('converts time strings and seconds accurately', () => {
        expect(TimeSchedule.calcStringTime('00:00')).toBe(0);
        expect(TimeSchedule.calcStringTime('09:30')).toBe((9 * 3600) + (30 * 60));
        expect(TimeSchedule.formatTime(0)).toBe('00:00');
        expect(TimeSchedule.formatTime((9 * 3600) + (30 * 60))).toBe('09:30');
    });

    it('supports string and sparse timeline keys without mutating source rows', () => {
        const sourceRows = {
            roomA: {
                title: 'Room A',
                schedule: [{ start: '09:00', end: '10:00', text: 'Morning' }]
            },
            '10': {
                title: 'Room 10',
                schedule: [{ start: '11:00', end: '12:00', text: 'Noon' }]
            }
        };

        const sc = new TimeSchedule(container, {
            startTime: '08:00',
            endTime: '18:00',
            rows: sourceRows
        });

        const timelines = sc.timelineData();
        expect(timelines).toHaveLength(2);
        expect(timelines.map((r) => r.title)).toEqual(['Room 10', 'Room A']);
        expect(timelines[0].schedule).toHaveLength(1);
        expect(timelines[1].schedule).toHaveLength(1);
        expect(JSON.stringify(timelines)).toContain('Morning');
        expect(sourceRows.roomA.schedule).toHaveLength(1);
        expect(sourceRows.roomA.schedule[0]).not.toHaveProperty('timeline');

        sc.destroy();
    });

    it('handles 00:00 (startTime: 0) and resetData / resetRowData', () => {
        const sc = new TimeSchedule(container, {
            startTime: '00:00',
            endTime: '06:00',
            rows: {
                '0': { title: 'Row 0', schedule: [] }
            }
        });

        sc.addSchedule('0', {
            startTime: 0,
            endTime: 3600,
            text: 'Midnight'
        });

        const schedules = sc.scheduleData();
        expect(schedules).toHaveLength(1);
        expect(schedules[0].start).toBe('00:00');
        expect(schedules[0].startTime).toBe(0);
        expect(container.querySelectorAll('.sc-bar')).toHaveLength(1);

        sc.resetData();
        expect(sc.scheduleData()).toHaveLength(0);
        expect(container.querySelectorAll('.sc-bar')).toHaveLength(0);
        expect(container.querySelectorAll('.sc-main .timeline')).toHaveLength(1);

        sc.resetRowData();
        expect(container.querySelectorAll('.sc-main .timeline')).toHaveLength(0);

        sc.destroy();
    });

    it('toggles draggable and resizable classes', () => {
        const sc = new TimeSchedule(container, {
            rows: {
                '0': {
                    title: 'Row 0',
                    schedule: [{ start: '09:00', end: '10:00', text: 'Task' }]
                }
            }
        });

        const bar = container.querySelector('.sc-bar') as HTMLElement;
        expect(bar.classList.contains('is-draggable-disabled')).toBe(false);
        expect(bar.classList.contains('is-resizable-disabled')).toBe(false);

        sc.setDraggable(false).setResizable(false);
        expect(bar.classList.contains('is-draggable-disabled')).toBe(true);
        expect(bar.classList.contains('is-resizable-disabled')).toBe(true);

        sc.setDraggable(true).setResizable(true);
        expect(bar.classList.contains('is-draggable-disabled')).toBe(false);
        expect(bar.classList.contains('is-resizable-disabled')).toBe(false);

        sc.destroy();
    });

    it('destroys previous instance when initialized twice on the same element', () => {
        const first = new TimeSchedule(container, {
            rows: { '0': { title: 'First', schedule: [] } }
        });
        const destroySpy = vi.spyOn(first, 'destroy');

        const second = new TimeSchedule(container, {
            rows: { '0': { title: 'Second', schedule: [] } }
        });

        expect(destroySpy).toHaveBeenCalledTimes(1);
        expect(container.querySelectorAll('.sc-menu')).toHaveLength(1);
        expect(container.querySelector('.timeline-title')?.textContent).toBe('Second');

        second.destroy();
        expect(container.children).toHaveLength(0);
    });

    it('invokes onScheduleClick when a timeline cell is clicked', () => {
        const onScheduleClick = vi.fn();
        const sc = new TimeSchedule(container, {
            startTime: '08:00',
            endTime: '10:00',
            widthTime: 1800,
            rows: { '0': { title: 'Row 0', schedule: [] } },
            onScheduleClick
        });

        const cell = container.querySelector('.tl') as HTMLElement;
        cell.click();

        expect(onScheduleClick).toHaveBeenCalledTimes(1);
        expect(onScheduleClick.mock.calls[0][1]).toBe('08:00');
        expect(onScheduleClick.mock.calls[0][2]).toBe('0');

        sc.destroy();
    });
});
