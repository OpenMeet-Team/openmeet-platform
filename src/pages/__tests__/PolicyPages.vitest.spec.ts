import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import TermsOfServicePage from '../TermsOfServicePage.vue'
import PrivacyPolicyPage from '../PrivacyPolicyPage.vue'
import AppFooterComponent from '../../components/footer/AppFooterComponent.vue'

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))

afterEach(() => vi.unstubAllGlobals())

describe('terms and privacy policy', () => {
  it.each([
    [TermsOfServicePage, 'https://openmeet.net/terms'],
    [PrivacyPolicyPage, 'https://openmeet.net/privacy']
  ])('the page here leads to %s', (page, url) => {
    const replace = vi.fn()
    vi.stubGlobal('location', { ...window.location, replace })
    const wrapper = mount(page, { global: { stubs: { 'q-page': { template: '<div><slot /></div>' } } } })
    expect(replace).toHaveBeenCalledWith(url)
    expect(wrapper.find('a').attributes('href')).toBe(url)
  })

  it('the footer links to both', () => {
    const wrapper = mount(AppFooterComponent, {
      shallow: true,
      global: {
        renderStubDefaultSlot: true,
        stubs: { 'q-btn': { props: ['label'], template: '<a v-bind="$attrs">{{ label }}</a>' } }
      }
    })
    const links = wrapper.findAll('a').map(a => [a.text(), a.attributes('href')])
    expect(links).toContainEqual(['Terms of Service', 'https://openmeet.net/terms'])
    expect(links).toContainEqual(['Privacy Policy', 'https://openmeet.net/privacy'])
  })
})
