import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import routes from '../routes'

describe('creating a group', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  // The first case loads every page of the routes: 3 s alone, more with other tests running
  it.each(['/dashboard/groups/create', '/groups/create'])('%s leads to openmeet.net, and this site stays where it was', async (path) => {
    const location = { href: '' }
    vi.stubGlobal('location', location)
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/privacy')

    await router.push(path)

    expect(location.href).toBe('https://openmeet.net/groups/new')
    expect(router.currentRoute.value.name).toBe('PrivacyPolicyPage')
  }, 30000)
})
