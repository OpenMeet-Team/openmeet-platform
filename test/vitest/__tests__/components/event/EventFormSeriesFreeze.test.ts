import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { Quasar, QForm, QInput, QCheckbox, QSelect, QCard, QCardSection, QIcon, QBtn } from 'quasar'
import { nextTick } from 'vue'
import EventFormBasicComponent from '../../../../../src/components/event/EventFormBasicComponent.vue'
import { EventEntity } from '../../../../../src/types'

// Event series are no longer available. The form must not offer a repeat option,
// must not call series endpoints, and must edit an event that belongs to a series
// as an ordinary event, without sending series or recurrence fields.

const { requests, delays, notifications, seriesEvent } = vi.hoisted(() => {
  const seriesEvent = {
    id: 7,
    ulid: 'ulid-7',
    slug: 'weekly-meetup-1',
    name: 'Weekly meetup',
    description: 'We meet every week',
    startDate: '2030-03-05T23:00:00.000Z',
    endDate: '2030-03-06T01:00:00.000Z',
    timeZone: 'America/New_York',
    type: 'in-person',
    location: 'Library',
    visibility: 'public',
    status: 'published',
    categories: [],
    seriesId: 3,
    seriesSlug: 'weekly-meetup',
    series: { id: 3, slug: 'weekly-meetup', name: 'Weekly meetup', recurrenceRule: { frequency: 'WEEKLY' } },
    isRecurring: true,
    isRecurrenceException: false,
    originalDate: '2030-03-05T23:00:00.000Z',
    recurrenceRule: { frequency: 'WEEKLY', interval: 1, byweekday: ['TU'] },
    recurrenceExceptions: [],
    recurrenceUntil: '2030-12-31T00:00:00.000Z',
    recurrenceCount: 10,
    recurrenceDescription: 'Weekly on Tuesday'
  }
  return {
    requests: [] as { method: string, url: string, body?: unknown }[],
    // Milliseconds to hold back the response for a URL
    delays: {} as Record<string, number>,
    notifications: { success: vi.fn() },
    seriesEvent
  }
})

vi.mock('../../../../../src/boot/axios', () => {
  const answer = (url: string) => {
    if (url === '/api/categories' || url === '/api/groups/me') return { data: [] }
    if (url.startsWith('/api/event-series')) {
      return { data: { slug: 'weekly-meetup', name: 'Weekly meetup', timeZone: 'America/New_York', recurrenceRule: { frequency: 'WEEKLY' } } }
    }
    return { data: JSON.parse(JSON.stringify(seriesEvent)) }
  }
  const respond = (method: string, url: string, body?: unknown) => {
    requests.push({ method, url, body })
    const delay = delays[url]
    if (delay) return new Promise(resolve => setTimeout(() => resolve(answer(url)), delay))
    return Promise.resolve(answer(url))
  }
  return {
    api: {
      get: vi.fn((url: string) => respond('get', url)),
      delete: vi.fn((url: string) => respond('delete', url)),
      post: vi.fn((url: string, body?: unknown) => respond('post', url, body)),
      put: vi.fn((url: string, body?: unknown) => respond('put', url, body)),
      patch: vi.fn((url: string, body?: unknown) => respond('patch', url, body))
    }
  }
})

vi.mock('../../../../../src/stores/auth-store', () => ({
  useAuthStore: vi.fn(() => ({
    isLoggedIn: true,
    user: { id: 1, slug: 'organizer' },
    getBlueskyDid: undefined,
    getBlueskyHandle: undefined
  }))
}))

vi.mock('../../../../../src/services/analyticsService', () => ({
  default: { trackEvent: vi.fn() }
}))

vi.mock('../../../../../src/composables/useNotification', () => ({
  useNotification: () => ({ notify: vi.fn(), success: notifications.success, error: vi.fn(), warning: vi.fn(), info: vi.fn() })
}))

vi.mock('../../../../../src/composables/useAtprotoPublishWarning', () => ({
  useAtprotoPublishWarning: () => ({ warnIfNeeded: vi.fn() })
}))

const SERIES_FIELDS = [
  'seriesId',
  'seriesSlug',
  'series',
  'isRecurring',
  'isRecurrenceException',
  'originalDate',
  'recurrenceRule',
  'recurrenceExceptions',
  'recurrenceUntil',
  'recurrenceCount',
  'recurrenceDescription'
]

const SERIES_URL = /event-series|\/events\/series\/|occurrences|\/api\/recurrence/

const flush = async () => {
  for (let i = 0; i < 10; i++) {
    await new Promise<void>(resolve => setTimeout(resolve, 0))
    await nextTick()
  }
}

const mountForm = (props: Record<string, unknown> = {}) => mount(EventFormBasicComponent, {
  props,
  global: {
    plugins: [Quasar],
    stubs: {
      UploadComponent: true,
      LocationComponent: true,
      SpinnerComponent: true,
      'q-markdown': true,
      'q-form': QForm,
      'q-input': QInput,
      'q-checkbox': QCheckbox,
      'q-select': QSelect,
      'q-card': QCard,
      'q-card-section': QCardSection,
      'q-icon': QIcon,
      'q-btn': QBtn,
      'q-tab': true,
      'q-tabs': true,
      'q-tab-panel': true,
      'q-tab-panels': true,
      'q-separator': true,
      'q-img': true
    }
  },
  attachTo: document.body
})

describe('EventFormBasicComponent - event series are no longer available', () => {
  let wrapper: VueWrapper

  beforeEach(() => {
    requests.length = 0
    for (const url of Object.keys(delays)) delete delays[url]
    notifications.success.mockClear()
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.useRealTimers()
  })

  it('does not offer a repeat option on a new event', async () => {
    wrapper = mountForm()
    await flush()

    // The start date defaults to tomorrow, which is when the repeat option used to appear
    expect((wrapper.vm as unknown as { eventData: EventEntity }).eventData.startDate).toBeTruthy()
    expect(wrapper.find('[data-cy="event-recurring-toggle"]').exists()).toBe(false)
    expect(wrapper.find('[data-cy="series-name-input"]').exists()).toBe(false)
    expect(wrapper.text()).not.toMatch(/recurring|series/i)
  })

  it('edits an event that belongs to a series as an ordinary event', async () => {
    wrapper = mountForm({ editEventSlug: 'weekly-meetup-1' })
    await flush()

    expect(wrapper.find('[data-cy="event-recurring-toggle"]').exists()).toBe(false)
    expect(wrapper.find('[data-cy="event-publish"]').text()).toBe('Publish')
    expect(wrapper.text()).not.toMatch(/recurring|series/i)

    await (wrapper.vm as unknown as { onPublish: () => Promise<void> }).onPublish()
    await flush()

    const updates = requests.filter(r => r.method === 'patch' && r.url === '/api/events/weekly-meetup-1')
    expect(updates).toHaveLength(1)
    const payload = updates[0].body as Record<string, unknown>
    expect(payload.name).toBe('Weekly meetup')
    for (const field of SERIES_FIELDS) {
      expect(payload, `update payload should not carry ${field}`).not.toHaveProperty(field)
    }

    expect(requests.filter(r => SERIES_URL.test(r.url)).map(r => `${r.method} ${r.url}`)).toEqual([])
    expect(requests.filter(r => r.method === 'post').map(r => r.url)).toEqual([])
  })

  it('duplicates an event that belongs to a series as a new ordinary event', async () => {
    wrapper = mountForm({ duplicateEventSlug: 'weekly-meetup-1' })
    await flush()

    const form = wrapper.vm as unknown as { eventData: EventEntity, onPublish: () => Promise<void> }
    expect(form.eventData.name).toBe('Weekly meetup')
    expect(wrapper.find('[data-cy="event-recurring-toggle"]').exists()).toBe(false)

    await form.onPublish()
    await flush()

    const creates = requests.filter(r => r.method === 'post' && r.url === '/api/events')
    expect(creates).toHaveLength(1)
    const payload = creates[0].body as Record<string, unknown>
    expect(payload.name).toBe('Weekly meetup')
    expect(payload.slug).toBeFalsy()
    for (const field of SERIES_FIELDS) {
      expect(payload, `create payload should not carry ${field}`).not.toHaveProperty(field)
    }

    expect(requests.filter(r => SERIES_URL.test(r.url)).map(r => `${r.method} ${r.url}`)).toEqual([])
    expect(requests.filter(r => r.method === 'patch')).toEqual([])
  })

  describe('duplicating keeps the time, so the organizer only picks a new date', () => {
    // The source meets 6:00 to 8:00 PM New York time (2030-03-05 23:00 to 01:00 UTC)
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date('2030-02-01T15:00:00.000Z'))
    })

    const startDateInput = () => wrapper.find('[data-cy="event-start-date"] input[data-cy="datetime-component-date-input"]')
    const startTimeInput = () => wrapper.find('[data-cy="event-start-date"] input[data-cy="datetime-component-time-input"]')

    it('copies the start time and length onto tomorrow, and keeps them when the date changes', async () => {
      wrapper = mountForm({ duplicateEventSlug: 'weekly-meetup-1' })
      await flush()

      const form = wrapper.vm as unknown as { eventData: EventEntity, onPublish: () => Promise<void> }
      // Tomorrow in New York, at the source's 6:00 PM, two hours long
      expect(form.eventData.startDate).toBe('2030-02-02T23:00:00.000Z')
      expect(form.eventData.endDate).toBe('2030-02-03T01:00:00.000Z')
      expect((startTimeInput().element as HTMLInputElement).value).toBe('6:00 PM')

      // The organizer changes only the date, to a day after the clocks change
      await startDateInput().setValue('2030-03-12')
      await startDateInput().trigger('keyup', { key: 'Enter' })
      await flush()

      expect(form.eventData.startDate).toBe('2030-03-12T22:00:00.000Z')
      expect(form.eventData.endDate).toBe('2030-03-13T00:00:00.000Z')
      expect((startTimeInput().element as HTMLInputElement).value).toBe('6:00 PM')

      await form.onPublish()
      await flush()

      const creates = requests.filter(r => r.method === 'post' && r.url === '/api/events')
      expect(creates).toHaveLength(1)
      const payload = creates[0].body as Record<string, unknown>
      expect(payload.name).toBe('Weekly meetup')
      expect(payload.startDate).toBe('2030-03-12T22:00:00.000Z')
      expect(payload.endDate).toBe('2030-03-13T00:00:00.000Z')
      expect(payload.timeZone).toBe('America/New_York')
      for (const field of SERIES_FIELDS) {
        expect(payload, `create payload should not carry ${field}`).not.toHaveProperty(field)
      }
      expect(requests.filter(r => SERIES_URL.test(r.url)).map(r => `${r.method} ${r.url}`)).toEqual([])
    })

    it('keeps the copied time when the groups list loads after the event', async () => {
      delays['/api/groups/me'] = 50
      wrapper = mountForm({ duplicateEventSlug: 'weekly-meetup-1' })
      await new Promise(resolve => setTimeout(resolve, 150))
      await flush()

      const form = wrapper.vm as unknown as { eventData: EventEntity }
      expect(form.eventData.startDate).toBe('2030-02-02T23:00:00.000Z')
      expect(form.eventData.endDate).toBe('2030-02-03T01:00:00.000Z')
    })

    it('keeps the copied time when the event loads after the form is shown', async () => {
      delays['/api/events/weekly-meetup-1'] = 50
      wrapper = mountForm({ duplicateEventSlug: 'weekly-meetup-1' })
      await new Promise(resolve => setTimeout(resolve, 150))
      await flush()

      const form = wrapper.vm as unknown as { eventData: EventEntity }
      expect(form.eventData.startDate).toBe('2030-02-02T23:00:00.000Z')
      expect(form.eventData.endDate).toBe('2030-02-03T01:00:00.000Z')
      expect((startTimeInput().element as HTMLInputElement).value).toBe('6:00 PM')
    })

    it('asks the organizer to pick a new date', async () => {
      wrapper = mountForm({ duplicateEventSlug: 'weekly-meetup-1' })
      await flush()
      await new Promise(resolve => setTimeout(resolve, 150))

      expect(notifications.success).toHaveBeenCalledWith('Event details copied. Pick a new date.')
    })
  })
})
