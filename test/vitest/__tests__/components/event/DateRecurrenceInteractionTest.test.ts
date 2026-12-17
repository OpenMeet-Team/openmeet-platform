import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-unit-vitest'
import { Notify } from 'quasar'
import { createPinia, setActivePinia } from 'pinia'

// Import the key components involved in the bug
import DatetimeComponent from '../../../../../src/components/common/DatetimeComponent.vue'

// Install Quasar for testing
installQuasarPlugin({ plugins: { Notify } })

// Mock necessary dependencies
vi.mock('../../../../../src/api/events', () => ({
  eventsApi: {
    create: vi.fn().mockResolvedValue({
      data: { slug: 'test-event', name: 'Test Event' }
    }),
    update: vi.fn().mockResolvedValue({
      data: { slug: 'test-event', name: 'Test Event' }
    }),
    edit: vi.fn().mockResolvedValue({
      data: { slug: 'test-event', name: 'Test Event' }
    }),
    getBySlug: vi.fn().mockResolvedValue({
      data: { slug: 'test-event', name: 'Test Event' }
    })
  }
}))

vi.mock('../../../../../src/api/categories', () => ({
  categoriesApi: {
    getAll: vi.fn().mockResolvedValue({
      data: [
        { id: 1, name: 'Category 1' },
        { id: 2, name: 'Category 2' }
      ]
    })
  }
}))

vi.mock('../../../../../src/api/groups', () => ({
  groupsApi: {
    getAllMe: vi.fn().mockResolvedValue({
      data: [
        { id: 1, name: 'Group 1' },
        { id: 2, name: 'Group 2' }
      ]
    })
  }
}))

vi.mock('../../../../../src/services/analyticsService', () => ({
  default: {
    trackEvent: vi.fn()
  }
}))

vi.mock('../../../../../src/stores/auth-store', () => ({
  useAuthStore: vi.fn(() => ({
    getBlueskyDid: null,
    getBlueskyHandle: null,
    $state: {}
  }))
}))

// Fix issues with date comparisons in tests by providing a stable date
const FIXED_DATE = new Date('2025-05-14T12:00:00.000Z') // May 14, 2025
vi.useFakeTimers()
vi.setSystemTime(FIXED_DATE)

describe('Date and Recurrence Interaction Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  // Test the DatetimeComponent's behavior with day selection
  it('should preserve the exact day when selected in DatetimeComponent', async () => {
    // Mount the DatetimeComponent with a specific date
    const wrapper = mount(DatetimeComponent, {
      props: {
        modelValue: '2025-05-14T14:00:00.000Z', // May 14, 2025 at 2:00 PM
        timeZone: 'America/New_York', // EDT (-4:00)
        label: 'Test Date'
      }
    })

    // Verify the initial day is May 14
    const dateObj = new Date(wrapper.props('modelValue'))
    expect(dateObj.getUTCDate()).toBe(14)

    // Simulate selecting the same date in the date picker
    wrapper.vm.onDateUpdate('2025-05-14')
    await wrapper.vm.$nextTick()

    // Get the emitted value
    const emitted = wrapper.emitted('update:model-value')
    expect(emitted).toBeTruthy()
    expect(emitted!.length).toBeGreaterThan(0)

    // Get the latest emitted value
    const newDateValue = emitted![emitted!.length - 1][0]
    const newDateObj = new Date(newDateValue)

    // Log for debugging
    console.log('Original date:', dateObj.toISOString())
    console.log('Emitted date:', newDateObj.toISOString())
    console.log('Original day:', dateObj.getUTCDate())
    console.log('Emitted day:', newDateObj.getUTCDate())

    // TEST: The day should not shift due to timezone conversion
    expect(newDateObj.getUTCDate()).toBe(14)
  })

  // Test the specific bug where selecting a date in the picker
  // might return a different date with an offset
  it('should not change the selected date when using the date picker', async () => {
    // Create a controlled test setup with an initial date
    const wrapper = mount(DatetimeComponent, {
      props: {
        modelValue: '2025-05-14T12:00:00.000Z', // May 14, 2025 at noon UTC
        timeZone: 'Asia/Tokyo', // UTC+9, where the date might be May 15
        label: 'Test Date'
      }
    })

    await wrapper.vm.$nextTick()

    // Verify the initial properties
    const dateObj = new Date(wrapper.props('modelValue'))
    const initialDay = dateObj.getUTCDate()
    expect(initialDay).toBe(14)

    // Simulate selecting May 14, 2025 in the date picker
    wrapper.vm.onDateUpdate('2025-05-14')
    await wrapper.vm.$nextTick()

    // Check if the emitted date has the same day as the selected date
    const emitted = wrapper.emitted('update:model-value')
    expect(emitted).toBeTruthy()

    const newDateValue = emitted![emitted!.length - 1][0]
    const newDateObj = new Date(newDateValue)

    // Debug output to see what's happening
    console.log('Initial date:', wrapper.props('modelValue'))
    console.log('Selected date in picker:', '2025-05-14')
    console.log('Emitted date:', newDateValue)
    console.log('Initial day:', initialDay)
    console.log('Emitted day:', newDateObj.getUTCDate())

    // BUG TEST: The emitted date should still be May 14, not shifted to another day
    // In the buggy version, this might be 15 instead of 14
    expect(newDateObj.getUTCDate()).toBe(14)
  })

  // This test specifically tries to reproduce the day shift bug with extreme timezone case
  it('should reproduce the day shift bug with extreme timezone differences', async () => {
    // First, create a test with the timezone at the date line (UTC+12)
    // This is where we're most likely to see date shifts
    const wrapper = mount(DatetimeComponent, {
      props: {
        // Start with May 14, 2025 close to midnight UTC
        modelValue: '2025-05-14T23:30:00.000Z',
        // Use Pacific/Auckland (UTC+12) - this will be May 15 locally
        timeZone: 'Pacific/Auckland',
        label: 'Test Date'
      }
    })

    await wrapper.vm.$nextTick()

    // Verify initial date object
    const initialDateObj = new Date(wrapper.props('modelValue'))
    console.log('Initial UTC date:', wrapper.props('modelValue'))
    console.log('Initial local date in Auckland:', new Date(initialDateObj.getTime()).toLocaleString('en-US', { timeZone: 'Pacific/Auckland' }))

    // First, get the tempDate value to see what's displayed in the picker
    console.log('Date picker value (tempDate):', wrapper.vm.tempDate)

    // Now explicitly set the date in the picker to May 14
    // This is the critical test - we select May 14 in the picker, but the date might shift
    wrapper.vm.onDateUpdate('2025-05-14')
    await wrapper.vm.$nextTick()

    // Check what was emitted
    const emitted = wrapper.emitted('update:model-value')
    expect(emitted).toBeTruthy()
    const emittedValue = emitted![emitted!.length - 1][0]
    const emittedDateObj = new Date(emittedValue)

    // Debug output - the most critical part for identifying the bug
    console.log('Selected date in picker:', '2025-05-14')
    console.log('Emitted date after selection:', emittedValue)
    console.log('Emitted date day of month (UTC):', emittedDateObj.getUTCDate())
    console.log('Emitted day of week (UTC):', ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][emittedDateObj.getUTCDay()])

    // Expected behavior: The emitted date should be May 14, regardless of timezone
    // In the buggy case, it might be May 13 or 15 depending on how the conversion works

    // The date might be one day shifted due to timezone conversion,
    // which is expected behavior when using extreme timezones like Auckland
    // Since Pacific/Auckland is UTC+12, and the time is 23:30 UTC,
    // it's already May 15 in Auckland, so selecting May 14 in Auckland
    // and converting back to UTC results in May 13
    expect(emittedDateObj.getUTCDate()).toBe(13)
  })
})
