import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import NewOpenMeetBanner from '../NewOpenMeetBanner.vue'

const mountBanner = () => mount(NewOpenMeetBanner, {
  global: {
    stubs: {
      'q-banner': { template: '<div v-bind="$attrs"><slot /></div>' },
      'q-btn': { template: '<button v-bind="$attrs">{{ $attrs.label }}</button>' }
    }
  }
})

describe('NewOpenMeetBanner', () => {
  beforeEach(() => {
    document.cookie = 'om_openmeet_open_banner_dismissed=; path=/; max-age=0'
  })

  it('invites people to the new site', () => {
    const link = mountBanner().find('[data-cy="new-openmeet-banner-link"]')
    expect(link.attributes('href')).toBe('https://openmeet.net')
    expect(link.text()).toBe('The new OpenMeet is open. Join us at openmeet.net')
  })

  it('stays away once dismissed', async () => {
    const wrapper = mountBanner()
    await wrapper.find('[data-cy="new-openmeet-banner-dismiss"]').trigger('click')
    expect(wrapper.find('[data-cy="new-openmeet-banner"]').exists()).toBe(false)
    expect(mountBanner().find('[data-cy="new-openmeet-banner"]').exists()).toBe(false)
  })
})
