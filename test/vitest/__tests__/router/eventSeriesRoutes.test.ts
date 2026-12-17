import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-unit-vitest'
import { createRouter, createMemoryHistory, RouteComponent } from 'vue-router'
import routes from '../../../../src/router/routes'

installQuasarPlugin()

// Event series are no longer available: old series links must not open series pages
describe('event series routes', () => {
  const router = createRouter({ history: createMemoryHistory(), routes })

  it('has no event series pages', () => {
    const names = router.getRoutes().map(route => route.name)
    expect(names).not.toContain('EventSeriesPage')
    expect(names).not.toContain('CreateEventSeriesPage')
  })

  it.each([
    '/event-series/weekly-meetup',
    '/event-series/create',
    '/event-series'
  ])('sends %s to the series-unavailable page', (path) => {
    expect(router.resolve(path).name).toBe('EventSeriesUnavailablePage')
  })

  it('tells the visitor event series are no longer available', async () => {
    const record = router.getRoutes().find(route => route.name === 'EventSeriesUnavailablePage')
    expect(record).toBeDefined()

    const load = record?.components?.default as unknown as () => Promise<{ default: RouteComponent }>
    const page = (await load()).default
    const wrapper = mount(page, {
      global: { stubs: { 'router-link': true } }
    })

    expect(wrapper.text()).toContain('Event series are no longer available')
  })
})
