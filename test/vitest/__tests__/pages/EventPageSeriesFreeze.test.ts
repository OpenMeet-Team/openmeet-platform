import { mount, VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-unit-vitest'
import { nextTick } from 'vue'
import { getRouter } from 'vue-router-mock'
import EventPage from '../../../../src/pages/EventPage.vue'
import { installRouter } from '../../install-router'
import { installPinia } from '../../install-pinia'
import { useEventStore } from '../../../../src/stores/event-store'
import { EventEntity } from '../../../../src/types'

// Event series are no longer available. An event that belongs to a series must
// show and work as an ordinary event, and the page must not call series endpoints.

const { requests, authState } = vi.hoisted(() => ({
  requests: [] as { method: string, url: string }[],
  authState: { slug: 'visitor' }
}))

vi.mock('../../../../src/boot/axios', () => {
  const respond = (method: string, url: string) => {
    requests.push({ method, url })
    return Promise.resolve({ data: method === 'get' ? [] : {} })
  }
  return {
    api: {
      get: vi.fn((url: string) => respond('get', url)),
      delete: vi.fn((url: string) => respond('delete', url)),
      post: vi.fn((url: string) => respond('post', url)),
      put: vi.fn((url: string) => respond('put', url)),
      patch: vi.fn((url: string) => respond('patch', url))
    }
  }
})
vi.mock('src/api/chat', () => ({
  chatApi: {}
}))
vi.mock('../../../../src/stores/auth-store', () => ({
  useAuthStore: vi.fn(() => ({
    user: { slug: authState.slug, id: 1 },
    getUserId: 1,
    getUserSlug: authState.slug,
    isFullyAuthenticated: false
  }))
}))

installQuasarPlugin()
installPinia({ createSpy: vi.fn })
installRouter({
  spy: {
    create: fn => vi.fn(fn),
    reset: spy => spy.mockClear()
  }
})

const SERIES_URL = /event-series|\/events\/series\/|occurrences|\/api\/recurrence/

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
  status: 'published',
  location: 'Library',
  attendee: null,
  attendeesCount: 3,
  categories: [],
  topics: [],
  user: { id: 2, slug: 'event-owner', name: 'Event Owner' },
  seriesId: 3,
  seriesSlug: 'weekly-meetup',
  series: {
    id: 3,
    slug: 'weekly-meetup',
    name: 'Weekly meetup series',
    description: 'Every Tuesday',
    recurrenceRule: { frequency: 'WEEKLY' },
    user: { id: 9, slug: 'series-owner' }
  },
  isRecurring: true,
  recurrenceRule: { frequency: 'WEEKLY', interval: 1, byweekday: ['TU'] },
  recurrenceDescription: 'Weekly on Tuesday'
} as unknown as EventEntity

const flush = async () => {
  for (let i = 0; i < 10; i++) {
    await new Promise<void>(resolve => setTimeout(resolve, 0))
    await nextTick()
  }
}

describe('EventPage - event series are no longer available', () => {
  let wrapper: VueWrapper

  // The page resets the event store when it unmounts, so load the event before each mount
  const loadEvent = () => {
    const eventStore = useEventStore()
    eventStore.event = JSON.parse(JSON.stringify(seriesEvent))
    eventStore.errorMessage = null
    eventStore.isLoading = false
  }

  beforeEach(() => {
    requests.length = 0
    authState.slug = 'visitor'
    global.window.scrollTo = vi.fn()
    loadEvent()
    getRouter().setParams({ slug: 'weekly-meetup-1' })
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  it('shows an event that belongs to a series as an ordinary event, without series calls', async () => {
    wrapper = mount(EventPage)
    await flush()

    const html = wrapper.html()
    expect(wrapper.find('[data-cy="event-name"]').text()).toBe('Weekly meetup')
    expect(html).not.toContain('Part of a Series')
    expect(html).not.toContain('Weekly meetup series')
    expect(html).not.toMatch(/upcoming occurrences/i)
    expect(html).not.toContain('View Series')
    expect(html).not.toContain('Weekly on Tuesday')

    expect(requests.filter(r => SERIES_URL.test(r.url)).map(r => `${r.method} ${r.url}`)).toEqual([])
  })

  it('ignores an old link to a future occurrence', async () => {
    await getRouter().setQuery({ templateView: 'true', occurrenceDate: '2030-03-12T23:00:00.000Z' })
    wrapper = mount(EventPage)
    await flush()

    expect(wrapper.find('[data-cy="event-template-materialize-button"]').exists()).toBe(false)
    expect(wrapper.find('[data-cy="event-template-unauthorized-button"]').exists()).toBe(false)
    expect(wrapper.html()).not.toContain('This is a future occurrence')
    expect(requests.filter(r => SERIES_URL.test(r.url)).map(r => `${r.method} ${r.url}`)).toEqual([])
  })

  it('gives organizer tools to the event owner, not to the series owner', async () => {
    authState.slug = 'series-owner'
    wrapper = mount(EventPage)
    await flush()
    expect(wrapper.find('[data-cy="Organizer-tools"]').exists()).toBe(false)
    wrapper.unmount()

    authState.slug = 'event-owner'
    loadEvent()
    wrapper = mount(EventPage)
    await flush()
    expect(wrapper.find('[data-cy="Organizer-tools"]').exists()).toBe(true)
  })
})
