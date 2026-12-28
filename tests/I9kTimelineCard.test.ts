import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import I9kTimelineCard from '../src/components/I9kTimelineCard.vue';

afterEach(() => {
  vi.restoreAllMocks();
});

const dateOf = (date: string | Date) =>
  mount(I9kTimelineCard, { props: { date } }).get('.i9k-timeline-card__time').text();

describe('I9kTimelineCard', () => {
  it('formats an ISO date in UTC and defaults to medium size', () => {
    const wrapper = mount(I9kTimelineCard, { props: { date: '2026-01-25' } });

    expect(wrapper.get('.i9k-timeline-card__time').text()).toBe('January 25, 2026');
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['timeline', 'i9k-timeline-card', 'i9k-timeline-card--md']),
    );
  });

  it.each([
    ['2026-01-25T10:00:00Z', 'January 25, 2026'],
    ['2026-01-25T23:30:00.000Z', 'January 25, 2026'],
    // No offset: read as a local time, this would move with the time zone of the server or reader.
    ['2026-01-25T23:30:00', 'January 25, 2026'],
    ['2026-01-25 23:30:00', 'January 25, 2026'],
    // The author's own day, though it is still January 24 or already January 26 in UTC.
    ['2026-01-25T00:30:00+03:00', 'January 25, 2026'],
    ['2026-01-25T22:30:00-05:00', 'January 25, 2026'],
    ['2026-01', 'January 1, 2026'],
  ])('shows the day written in %s', (date, expected) => {
    expect(dateOf(date)).toBe(expected);
  });

  it('shows the UTC day of a Date', () => {
    expect(dateOf(new Date('2026-01-25T23:30:00Z'))).toBe('January 25, 2026');
  });

  it.each(['25/01/2026', 'January 25, 2026', '2026-13-45', new Date(NaN)])(
    'still renders the card, without a date, when it cannot read %s',
    (date) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const wrapper = mount(I9kTimelineCard, { props: { date }, slots: { title: 'An event' } });

      expect(wrapper.get('.i9k-timeline-card__time').text()).toBe('');
      expect(wrapper.get('.i9k-timeline-card__title').text()).toBe('An event');
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('I9kTimelineCard cannot read'));
    },
  );

  it('renders a card with an empty date without a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(dateOf('')).toBe('');
    expect(warn).not.toHaveBeenCalled();
  });

  it('renders semantic title, default, and thumbnail slots', () => {
    const wrapper = mount(I9kTimelineCard, {
      props: { date: '2026-01-25', linked: true },
      slots: {
        title: '<a href="/article">Article title</a>',
        default: '<p>Article summary</p>',
        thumbnail: '<img src="/thumbnail.jpg" alt="" />',
      },
    });

    expect(wrapper.get('.i9k-timeline-card__title').text()).toBe('Article title');
    expect(wrapper.get('.i9k-timeline-card__main').text()).toContain('Article summary');
    expect(wrapper.get('.i9k-timeline-card__thumbnail img').attributes('src')).toBe(
      '/thumbnail.jpg',
    );
    expect(wrapper.get('.i9k-timeline-card__card').classes()).toEqual(
      expect.arrayContaining(['timeline__card', 'timeline__card--linked']),
    );
  });

  it.each(['sm', 'md', 'lg'] as const)('renders the %s size', (size) => {
    const wrapper = mount(I9kTimelineCard, { props: { date: '2026-01-25', size } });

    expect(wrapper.classes()).toContain(`i9k-timeline-card--${size}`);
  });

  it('preserves legacy default-slot markup', () => {
    const wrapper = mount(I9kTimelineCard, {
      props: { date: '2026-01-25' },
      slots: { default: '<h3 class="timeline__title">Legacy title</h3>' },
    });

    expect(wrapper.get('.timeline__title').text()).toBe('Legacy title');
  });
});
