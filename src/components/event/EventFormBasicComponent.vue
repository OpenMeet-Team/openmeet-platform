<template>
  <div class="c-event-form-basic-component">
    <SpinnerComponent v-if="isLoading" class="c-event-form-basic-component" />
    <q-form data-cy="event-form" ref="formRef" @submit="onSubmit" v-if="!isLoading">

      <!-- Responsive Two-Column Layout -->
      <div class="row q-col-gutter-md">
        <!-- Left Column: Basic Information -->
        <div class="col-12 col-lg-7">
          <!-- Basic Information Card -->
          <q-card class="q-mb-md" data-cy="basic-info-card" role="group" aria-labelledby="basic-info-heading">
            <q-card-section>
              <div id="basic-info-heading" class="text-h6 q-mb-md">
                <q-icon name="sym_r_event" class="q-mr-sm" aria-hidden="true" />
                Basic Information
              </div>

              <!-- Event Name -->
              <q-input data-cy="event-name-input" v-model="eventData.name" label="Event Title *" filled maxlength="80" counter
                :rules="[(val: string) => !!val || 'Title is required']" class="q-mb-md" />

              <!-- Event Group -->
              <q-select v-if="groupsOptions && groupsOptions.length" data-cy="event-group" :readonly="!!eventData.id" v-model="eventData.group"
                :options="groupsOptions" filled option-value="id" option-label="name" map-options emit-value clearable
                label="Group" class="q-mb-md" />

              <!-- Event Categories -->
              <q-select data-cy="event-categories" v-model="eventData.categories" :options="categoryOptions"
                filled multiple use-chips option-value="id" option-label="name" label="Categories" class="q-mb-md" />

              <!-- Event Date and Time -->
              <div class="q-mb-md">
                <div class="text-subtitle2 q-mb-sm q-pl-sm">Date and Time</div>

                <!-- Event Start Date -->
                <div>
                  <DatetimeComponent data-cy="event-start-date" required label="Starting date and time *"
                    v-model="eventData.startDate" :timeZone="eventData.timeZone" @update:timeZone="eventData.timeZone = $event"
                    @update:time-info="handleStartTimeInfo"
                    reactive-rules :rules="[(val: string) => !!val || 'Date is required']" />
                </div>

                <!-- Event End Date -->
                <template v-if="eventData.startDate">
                  <q-checkbox data-cy="event-set-end-time" class="q-mt-md" v-model="hasEndDate"
                    @update:model-value="setEndDate" label="Set an end time..." />

                  <div v-if="hasEndDate" data-cy="end-date-wrapper" :class="{ 'q-field--error': endDateError }">
                    <DatetimeComponent data-cy="event-end-date" label="Ending date and time"
                      v-model="eventData.endDate" :showTimeZone=false :timeZone="eventData.timeZone" @update:timeZone="eventData.timeZone = $event"
                      @update:time-info="handleEndTimeInfo">
                      <template v-slot:hint>
                        <div class="text-bold">
                          {{ getHumanReadableDateDifference(eventData.startDate, eventData.endDate) }}
                        </div>
                      </template>
                    </DatetimeComponent>
                    <div v-if="endDateError" data-cy="end-date-error" class="text-negative text-caption q-mt-xs">
                      {{ endDateError }}
                    </div>
                  </div>

                </template>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Right Column: Event Settings and Categories -->
        <div class="col-12 col-lg-5">
          <!-- Event Settings Card -->
          <q-card class="q-mb-md" data-cy="event-settings-card" role="group" aria-labelledby="event-settings-heading">
            <q-card-section>
              <div id="event-settings-heading" class="text-h6 q-mb-md">
                <q-icon name="sym_r_settings" class="q-mr-sm" aria-hidden="true" />
                Event Settings
              </div>

              <!-- Event Visibility -->
              <div class="q-mb-md">
                <q-select
                  data-cy="event-visibility"
                  v-model="eventData.visibility"
                  label="Visibility"
                  option-value="value"
                  option-label="label"
                  emit-value
                  map-options
                  :options="visibilityOptions"
                  filled
                />
                <p class="text-caption q-mt-sm" v-if="eventData.visibility === EventVisibility.Private">
                  Private events are hidden from search and accessible only by direct link or group members.
                </p>
                <p class="text-caption q-mt-sm" v-if="eventData.visibility === EventVisibility.Public">
                  Public events are visible to everyone and appear in search results.
                </p>
                <p class="text-caption q-mt-sm" v-if="eventData.visibility === EventVisibility.Unlisted">
                  Unlisted events are hidden from search but anyone with the link can view them.
                </p>
                <p class="text-caption q-mt-sm text-info">
                  <q-icon name="sym_r_info" size="xs" aria-hidden="true" />
                  Private events with invitations launching soon. Use "Unlisted" for now.
                </p>
                <p class="text-caption q-mt-sm text-info" v-if="eventData.visibility === EventVisibility.Public && authStore.getBlueskyDid">
                  <q-icon name="fa-solid fa-at" size="xs" aria-hidden="true" />
                  Public events are automatically published to AT Protocol.
                </p>
              </div>

              <!-- Attendee Settings -->
              <q-separator spaced />
              <div class="text-subtitle2 q-my-sm q-pl-sm">Attendee Settings</div>

              <div class="q-mb-md">
                <!-- Max Attendees -->
                <q-toggle data-cy="event-max-attendees" :model-value="!!eventData.maxAttendees"
                  @update:model-value="eventData.maxAttendees = Number($event)" label="Limit number of attendees?" />
                <q-input data-cy="event-max-attendees-input" v-if="eventData.maxAttendees"
                  v-model.number="eventData.maxAttendees" label="Maximum Attendees" filled type="number" class="q-mt-sm" :rules="[
                    (val: number) => val > 0 || 'Maximum attendees must be greater than 0',
                  ]" />
                <!-- Event Waitlist -->
                <div class="q-mt-sm">
                  <q-toggle v-if="eventData.maxAttendees" data-cy="event-waitlist" :model-value="!!eventData.allowWaitlist"
                    @update:model-value="eventData.allowWaitlist = $event" label="Enable waitlist?" />
                </div>
              </div>

              <!-- Group Membership -->
              <div class="q-mb-md" v-if="eventData.group">
                <q-toggle data-cy="event-require-group-membership"
                  :model-value="!!eventData.requireGroupMembership"
                  @update:model-value="eventData.requireGroupMembership = $event" label="Require group membership?" />
              </div>

              <!-- Approval Settings -->
              <q-separator spaced />
              <div class="text-subtitle2 q-my-sm q-pl-sm">Approval Settings</div>

              <div>
                <q-toggle data-cy="event-require-approval" :model-value="!!eventData.requireApproval"
                  @update:model-value="eventData.requireApproval = $event" label="Require approval for attendance?" />

                <!-- If require approval, show approval question -->
                <q-input type="textarea" counter maxlength="255" v-if="eventData.requireApproval"
                  data-cy="event-approval-question" v-model="eventData.approvalQuestion" label="Approval Question"
                  filled class="q-mt-sm" />
              </div>
            </q-card-section>
          </q-card>

        </div>
      </div>

      <!-- Full Width: Location Card -->
      <q-card class="q-mb-md" data-cy="location-card" role="group" aria-labelledby="location-heading">
        <q-card-section>
          <div id="location-heading" class="text-h6 q-mb-md">
            <q-icon name="sym_r_location_on" class="q-mr-sm" aria-hidden="true" />
            Event Type & Location
          </div>

          <!-- Event Type -->
          <q-tabs data-cy="event-type" no-caps v-model="eventData.type" align="left" indicator-color="primary">
            <q-tab data-cy="event-type-in-person" label="In person" icon="sym_r_person_pin_circle" name="in-person" />
            <q-tab data-cy="event-type-online" label="Online" name="online" icon="sym_r_videocam" />
            <q-tab data-cy="event-type-hybrid" label="Hybrid" name="hybrid" icon="sym_r_diversity_2" />
          </q-tabs>

          <!-- Event Location Online -->
          <q-input data-cy="event-location-online" v-if="eventData.type && ['online', 'hybrid'].includes(eventData.type)"
            filled v-model="eventData.locationOnline" type="url" label="Link to the event" class="q-mt-md" />

          <!-- Event Location -->
          <LocationComponent data-cy="event-location" :location="eventData.location as string"
            :lat="eventData.lat as number" :lon="eventData.lon as number"
            v-if="eventData.type && ['in-person', 'hybrid'].includes(eventData.type)" @update:model-value="onUpdateLocation"
            label="Address or location" class="q-mt-md" :show-inline-map="true" />
        </q-card-section>
      </q-card>

      <!-- Full Width: Image Card -->
      <q-card class="q-mb-md" data-cy="image-card" role="group" aria-labelledby="image-heading">
        <q-card-section>
          <div id="image-heading" class="text-h6 q-mb-md">
            <q-icon name="sym_r_image" class="q-mr-sm" aria-hidden="true" />
            Event Image
          </div>

          <div class="row items-center q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <UploadComponent data-cy="event-image" label="Event image" :crop-options="{ autoZoom: true, aspectRatio: 16 / 9 }" @upload="onEventImageSelect" />
              <div class="text-caption text-grey-7 q-mt-xs">
                Recommended: 1920x1080 pixels (16:9 ratio). Images will be cropped to fit.
              </div>
            </div>

            <div class="col-12 col-sm-6" v-if="eventData && eventData.image && typeof eventData.image === 'object' && eventData.image.path">
              <q-img ratio="16/9" :src="eventData.image.path" spinner-color="white"
                class="rounded-borders" style="height: 120px; max-width: 220px" />
            </div>
          </div>
        </q-card-section>
      </q-card>

      <!-- Full Width: Description Card -->
      <q-card class="q-mb-md" data-cy="description-card" role="group" aria-labelledby="description-heading">
        <q-card-section>
          <div id="description-heading" class="text-h6 q-mb-md">
            <q-icon name="sym_r_description" class="q-mr-sm" aria-hidden="true" />
            Event Description
          </div>

          <q-tabs
            v-model="descriptionTab"
            no-caps
            align="left"
            indicator-color="primary"
          >
            <q-tab name="edit" label="Edit" icon="sym_r_edit" />
            <q-tab name="preview" label="Preview" icon="sym_r_visibility" />
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="descriptionTab" animated>
            <q-tab-panel name="edit" class="q-pa-none">
              <q-input
                data-cy="event-description"
                filled
                type="textarea"
                v-model="eventData.description"
                label="Event description *"
                counter
                maxlength="2000"
                autogrow
                input-style="min-height: 80px"
                class="q-mt-sm"
                :rules="[(val: string) => !!val && val.trim().length > 0 || 'Description is required']"
              />
              <div class="text-caption text-grey-7 q-mt-xs">
                Supports <a href="https://www.markdownguide.org/basic-syntax/" target="_blank" rel="noopener">Markdown</a>: **bold**, *italic*, [links](url), - bullets
              </div>
            </q-tab-panel>

            <q-tab-panel name="preview" class="q-pa-none">
              <div class="q-pa-md markdown-preview rounded-borders q-mt-sm">
                <q-markdown
                  :src="eventData.description || '*No content yet*'"
                  class="text-body1 description-preview"
                />
              </div>
            </q-tab-panel>
          </q-tab-panels>
        </q-card-section>
      </q-card>

      <!-- Notification Settings (only shown when editing an event) -->
      <q-card class="q-mb-md" v-if="eventData.slug" data-cy="notifications-card" role="group" aria-labelledby="notifications-heading">
        <q-card-section>
          <div id="notifications-heading" class="text-h6 q-mb-md">
            <q-icon name="sym_r_notifications" class="q-mr-sm" aria-hidden="true" />
            Update Notifications
          </div>

          <div>
            <q-checkbox
              data-cy="event-notify-attendees"
              v-model="sendNotifications"
              label="Notify attendees of this change"
            />
            <p class="text-caption q-mt-xs q-ml-md" data-cy="event-notify-attendees-hint">
              Send email to RSVPed attendees about this update
            </p>
          </div>
        </q-card-section>
      </q-card>

      <!-- Action buttons -->
      <div class="row justify-center q-gutter-md q-mt-md">
        <q-btn data-cy="event-cancel" no-caps outline label="Cancel" @click="$emit('close')" />
        <q-btn data-cy="event-save-draft" no-caps outline label="Save as draft"
          v-if="canSaveAsDraft" @click="onSaveDraft" />
        <q-btn data-cy="event-publish" no-caps color="primary" label="Publish"
          @click="onPublish" />
      </div>
    </q-form>
  </div>

</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue'
import { CategoryEntity, EventEntity, EventStatus, EventType, EventVisibility, FileEntity, GroupEntity } from '../../types'
import LocationComponent from '../common/LocationComponent.vue'
import { useNotification } from '../../composables/useNotification'
import { useAtprotoPublishWarning } from '../../composables/useAtprotoPublishWarning'
import UploadComponent from '../common/UploadComponent.vue'
import { eventsApi } from '../../api/events'
import DatetimeComponent from '../common/DatetimeComponent.vue'
import { categoriesApi } from '../../api/categories'
import { getHumanReadableDateDifference } from '../../utils/dateUtils'
import { QForm } from 'quasar'
import { groupsApi } from '../../api/groups'
import analyticsService from '../../services/analyticsService'
import SpinnerComponent from '../common/SpinnerComponent.vue'
import { useAuthStore } from '../../stores/auth-store'
import dateFormatting from '../../composables/useDateFormatting'
import { addDays, addHours } from 'date-fns'
import { logger } from '../../utils/logger'
import { ensureAbsoluteUrl } from '../../utils/urlUtils'
import { fromZonedTime, toZonedTime } from 'date-fns-tz'

const { success, error } = useNotification()
const onEventImageSelect = (file: FileEntity) => {
  eventData.value.image = file
}

const categoryOptions = ref<CategoryEntity[]>([])
const groupsOptions = ref<GroupEntity[]>([])

const emit = defineEmits(['created', 'updated', 'close'])
const formRef = ref<QForm | null>(null)
const isLoading = ref<boolean>(false)

// Notification toggle (for event updates only)
const sendNotifications = ref<boolean>(false)

// Computed visibility options - disable non-public when publishing to Bluesky
const visibilityOptions = [
  { label: 'Public', value: 'public', disable: false },
  { label: 'Unlisted', value: 'unlisted', disable: false },
  { label: 'Private (Coming soon)', value: 'private', disable: true }
]

// Initialize event data first
const eventData = ref<EventEntity>({
  name: '',
  description: '',
  slug: '',
  startDate: '',
  id: 0,
  type: EventType.InPerson,
  maxAttendees: 0,
  visibility: EventVisibility.Public,
  categories: [],
  ulid: '',
  sourceType: null,
  sourceId: null,
  sourceUrl: null,
  sourceData: null,
  lastSyncedAt: null,
  timeZone: dateFormatting.getUserTimezone(),
  group: undefined
})

// Tab for description editor (edit/preview)
const descriptionTab = ref('edit')

// Track the intended submit action to avoid setting status before validation
const pendingSubmitAction = ref<'publish' | 'draft' | null>(null)

// Track the original event status from server (not affected by form interactions)
// This determines if Save as Draft button should be shown
const originalEventStatus = ref<EventStatus | null>(null)

// Computed property to determine if Save as Draft should be shown
// Based on original status, not current in-flight status
const canSaveAsDraft = computed(() => {
  // Can save as draft if this is a new event OR was originally a draft
  // Cannot save as draft if event was already published
  return !originalEventStatus.value || originalEventStatus.value !== EventStatus.Published
})

// Store the displayed start and end times
const displayedStartTime = ref<string>('')
const displayedEndTime = ref<string>('')

// --- NEW: Local state for end date checkbox ---
const hasEndDate = ref(!!eventData.value.endDate)

// End date validation error state
const endDateError = ref<string>('')

// Watch for end date changes to validate against start date
watch([() => eventData.value.endDate, () => eventData.value.startDate], ([newEndDate, newStartDate]) => {
  // Only validate if both dates are set and hasEndDate is enabled
  if (hasEndDate.value && newEndDate && newStartDate) {
    const startMs = new Date(newStartDate).getTime()
    const endMs = new Date(newEndDate).getTime()
    if (endMs <= startMs) {
      endDateError.value = 'End time must be after start time'
    } else {
      endDateError.value = ''
    }
  } else {
    endDateError.value = ''
  }
})

// A duplicated event keeps its length: when only the start moves, the end moves with it
watch(() => [eventData.value.startDate, eventData.value.endDate], ([newStart, newEnd], [oldStart, oldEnd]) => {
  if (!props.duplicateEventSlug || !newStart || !oldStart || !newEnd || newEnd !== oldEnd) return
  const shift = new Date(newStart).getTime() - new Date(oldStart).getTime()
  eventData.value.endDate = new Date(new Date(newEnd).getTime() + shift).toISOString()
})

/**
 * Scrolls to and focuses the first form field with an error.
 * Called when form validation fails to help the user find the error.
 */
const scrollToFirstError = () => {
  const firstError = document.querySelector('.q-field--error')
  if (firstError) {
    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const input = firstError.querySelector('input, textarea') as HTMLElement | null
    input?.focus()
  }
}

const onSaveDraft = async () => {
  pendingSubmitAction.value = 'draft'
  const isValid = await formRef.value?.validate()
  if (!isValid) {
    scrollToFirstError()
    return
  }
  formRef.value?.submit()
}

const onPublish = async () => {
  pendingSubmitAction.value = 'publish'
  const isValid = await formRef.value?.validate()
  if (!isValid) {
    scrollToFirstError()
    return
  }
  formRef.value?.submit()
}

const onUpdateLocation = (address: { lat: number, lon: number, location: string }) => {
  eventData.value.lat = address.lat
  eventData.value.lon = address.lon
  eventData.value.location = address.location
}

const authStore = useAuthStore()
const { warnIfNeeded: warnAtprotoIfNeeded } = useAtprotoPublishWarning()

onMounted(() => {
  // Set once a duplicated event has copied its dates, so the defaults below don't replace them
  let datesCopied = false
  const promises = [
    categoriesApi.getAll().then(res => {
      categoryOptions.value = res.data
    }),
    groupsApi.getAllMe().then(res => {
      groupsOptions.value = res.data

      if (props.group) {
        // Since the q-select uses emit-value with option-value="id", we need to set the group id
        // But eventData.group should be the number (id) because of emit-value
        eventData.value.group = props.group.id as unknown as GroupEntity // Type assertion needed due to q-select emit-value behavior
      }

      // Set initial date if provided, unless a duplicated event has already set one
      if (props.initialDate && !datesCopied) {
        // Convert YYYY-MM-DD format to ISO string with default time (5:00 PM)
        const dateObj = new Date(props.initialDate + 'T17:00:00')
        eventData.value.startDate = dateObj.toISOString()
      } else if (!props.editEventSlug && !datesCopied) {
        // For new events without a preselected date, default to tomorrow at 5:00 PM
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(17, 0, 0, 0)
        eventData.value.startDate = tomorrow.toISOString()
      }
    })
  ]

  if (props.editEventSlug) {
    promises.push(
      eventsApi.edit(props.editEventSlug).then(res => {
        eventData.value = res.data
        // Track original status to determine if Save as Draft should be shown
        originalEventStatus.value = res.data.status || null
      })
    )
  }

  isLoading.value = true
  // Wait for all promises to resolve and then set loaded to true
  Promise.all(promises).finally(() => {
    isLoading.value = false
  })

  // Load event to duplicate if duplicateEventSlug is provided
  if (props.duplicateEventSlug) {
    promises.push(
      eventsApi.getBySlug(props.duplicateEventSlug).then(res => {
        const sourceEvent = res.data
        const timeZone = sourceEvent.timeZone || dateFormatting.getUserTimezone()

        // Copy fields that should be duplicated
        eventData.value = {
          ...eventData.value,
          name: sourceEvent.name,
          description: sourceEvent.description,
          location: sourceEvent.location,
          locationOnline: sourceEvent.locationOnline,
          lat: sourceEvent.lat,
          lon: sourceEvent.lon,
          type: sourceEvent.type,
          image: sourceEvent.image,
          categories: sourceEvent.categories,
          maxAttendees: sourceEvent.maxAttendees,
          visibility: sourceEvent.visibility,
          requireApproval: sourceEvent.requireApproval,
          approvalQuestion: sourceEvent.approvalQuestion,
          allowWaitlist: sourceEvent.allowWaitlist,
          requireGroupMembership: sourceEvent.requireGroupMembership,
          group: sourceEvent.group?.id as unknown as GroupEntity,
          timeZone,
          ...duplicateDates(sourceEvent, timeZone)
        }
        datesCopied = !!sourceEvent.startDate

        // Show notification after promises resolve
        setTimeout(() => {
          success('Event details copied. Pick a new date.')
        }, 100)
      }).catch(err => {
        console.error('Failed to load event to duplicate:', err)
        error('Failed to load event for duplication')
      })
    )
  }
})

// A duplicated event keeps the source's time of day (in its time zone) and length.
// Only the date is new: the date passed in, or tomorrow
const duplicateDates = (source: EventEntity, timeZone: string) => {
  if (!source.startDate) return {}
  const sourceStart = toZonedTime(new Date(source.startDate), timeZone)
  const start = props.initialDate ? new Date(props.initialDate + 'T00:00:00') : addDays(toZonedTime(new Date(), timeZone), 1)
  start.setHours(sourceStart.getHours(), sourceStart.getMinutes(), 0, 0)
  const startDate = fromZonedTime(start, timeZone)
  if (!source.endDate) return { startDate: startDate.toISOString() }
  const length = new Date(source.endDate).getTime() - new Date(source.startDate).getTime()
  return { startDate: startDate.toISOString(), endDate: new Date(startDate.getTime() + length).toISOString() }
}

interface Props { editEventSlug?: string, duplicateEventSlug?: string, group?: GroupEntity, initialDate?: string }

const props = withDefaults(defineProps<Props>(), {
  editEventSlug: undefined
})

// Event series are no longer available: an event that belongs to a series is
// saved as an ordinary event, without its series or recurrence fields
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
] as const

const onSubmit = async () => {
  // Apply the status based on the pending action (publish or draft)
  // This ensures status is only set AFTER form validation passes
  if (pendingSubmitAction.value === 'publish') {
    eventData.value.status = EventStatus.Published
  } else if (pendingSubmitAction.value === 'draft') {
    eventData.value.status = EventStatus.Draft
  }
  // Reset the pending action
  pendingSubmitAction.value = null

  // Validate end date is after start date if both are present
  if (eventData.value.startDate && eventData.value.endDate) {
    const startMs = new Date(eventData.value.startDate).getTime()
    const endMs = new Date(eventData.value.endDate).getTime()
    if (endMs <= startMs) {
      error('End time must be after start time')
      return
    }
  }

  logger.debug('FINAL EVENT DATA:', {
    startDate: eventData.value.startDate,
    timeZone: eventData.value.timeZone,
    currentTime: new Date().toISOString(),
    userTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  })

  logger.debug('Auth store Bluesky state:', {
    did: authStore.getBlueskyDid,
    handle: authStore.getBlueskyHandle,
    hasStore: !!authStore,
    storeState: authStore.$state
  })

  // Always remove series and recurrence fields from event data
  const event = {
    ...eventData.value
  }
  for (const field of SERIES_FIELDS) {
    delete event[field]
  }

  // Normalize online link URL to ensure it has a protocol
  if (event.locationOnline) {
    event.locationOnline = ensureAbsoluteUrl(event.locationOnline)
  }

  // Log event state before submission
  if (event.startDate) {
    logger.debug('Submitting event with date:', event.startDate)

    // Only apply defaults for completely new events without a specified time
    if (!props.editEventSlug && !displayedStartTime.value) {
      // For new events only, check if time is midnight and apply default if needed
      const dateObj = new Date(event.startDate)
      const hours = dateObj.getHours()
      const minutes = dateObj.getMinutes()

      // If time is midnight (00:00), set a reasonable default time (5:00 PM)
      if (hours === 0 && minutes === 0) {
        logger.debug('Time is midnight for new event, using default time (5:00 PM)')
        // Use DatetimeComponent to handle this properly
        const datePart = event.startDate.split('T')[0]
        const defaultTime = `${datePart}T17:00:00.000Z`
        event.startDate = defaultTime
      }
    }
  }

  if (eventData.value.categories) {
    event.categories = eventData.value.categories.map(category => {
      return typeof category === 'object' ? category.id : category
    }) as number[]
  }

  try {
    await createOrUpdateSingleEvent(event)
  } catch (err: unknown) {
    console.error('Failed to create/update event:', err)
    const axiosError = err as { response?: { data?: { message?: string } } }
    const errorMessage = axiosError.response?.data?.message || 'Failed to create event'
    error(errorMessage)
  }
}

// Function to handle creating or updating a single event
const createOrUpdateSingleEvent = async (event: EventEntity) => {
  try {
    let createdEvent

    // If updating an existing event
    if (event.slug) {
      // Add sendNotifications parameter to the update payload
      const updatePayload = {
        ...event,
        sendNotifications: sendNotifications.value
      }

      const res = await eventsApi.update(event.slug, updatePayload)
      createdEvent = res.data

      // Ensure the status is preserved for correct navigation
      if (event.status && (!createdEvent.status || createdEvent.status !== event.status)) {
        logger.debug('Status missing in API response, adding from request:', event.status)
        createdEvent.status = event.status
      }

      emit('updated', createdEvent)
      success('Event updated successfully')
      warnAtprotoIfNeeded()

      analyticsService.trackEvent('event_updated', {
        event_id: createdEvent.id,
        name: createdEvent.name
      })
    } else {
      // Creating a new event
      // Create event in our system
      const res = await eventsApi.create(event)
      createdEvent = res.data

      // Ensure the status is preserved for correct navigation
      if (event.status && (!createdEvent.status || createdEvent.status !== event.status)) {
        logger.debug('Status missing in API response, adding from request:', event.status)
        createdEvent.status = event.status
      }

      logger.debug('Created event response:', createdEvent)
      emit('created', createdEvent)
      success('Event created successfully')
      warnAtprotoIfNeeded()

      analyticsService.trackEvent('event_created', {
        event_id: createdEvent.id,
        name: createdEvent.name,
        source: event.sourceType || 'web'
      })
    }
  } catch (err: unknown) {
    console.error('Failed to create/update single event:', err)
    const axiosError = err as { response?: { data?: { message?: string } } }
    const errorMessage = axiosError.response?.data?.message || 'Failed to create/update event'
    error(errorMessage)
    throw err
  }
}

// Handle time info updates from the DatetimeComponent
const handleStartTimeInfo = (timeInfo: { originalHours: number, originalMinutes: number, formattedTime: string }) => {
  logger.debug('Received time info from DatetimeComponent:', timeInfo)

  // Store the formatted time for display - only used for UI purposes
  displayedStartTime.value = timeInfo.formattedTime

  // Trust the DatetimeComponent to handle timezone conversion correctly
  // No additional conversion or correction is needed
}

// Handle time info updates for end date
// Method to handle setting/clearing end date
const setEndDate = (checked: boolean) => {
  hasEndDate.value = checked // Directly reflect the checkbox state

  if (checked) {
    // If we are checking the box AND a start date exists,
    // always try to set/re-calculate a default end date
    if (eventData.value.startDate && eventData.value.timeZone) {
      try {
        const eventTz = eventData.value.timeZone
        const startDateUtc = new Date(eventData.value.startDate)
        const startDateInEventTz = toZonedTime(startDateUtc, eventTz)
        const endDateInEventTz = addHours(startDateInEventTz, 1)
        const endDateUtc = fromZonedTime(endDateInEventTz, eventTz)
        eventData.value.endDate = endDateUtc.toISOString()
        // eslint-disable-next-line no-console
        logger.debug(`[setEndDate] Defaulted/Recalculated end date: ${eventData.value.endDate}`)
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('[setEndDate] Error calculating default end date with timezone:', e)
        eventData.value.endDate = eventData.value.startDate
      }
    } else if (eventData.value.startDate && !eventData.value.timeZone) {
      // Fallback if timezone is somehow missing
      try {
        const startDateObj = new Date(eventData.value.startDate)
        if (!isNaN(startDateObj.getTime())) {
          startDateObj.setHours(startDateObj.getHours() + 1)
          eventData.value.endDate = startDateObj.toISOString()
          // eslint-disable-next-line no-console
          console.warn('[setEndDate] Defaulted end date (UTC based) as event timezone was missing')
        } else {
          // eslint-disable-next-line no-console
          console.warn('[setEndDate] Cannot default end date: Invalid start date')
          eventData.value.endDate = null
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('[setEndDate] Error calculating default end date (UTC fallback): ', e)
        eventData.value.endDate = eventData.value.startDate
      }
    }
  } else { // If unchecked
    eventData.value.endDate = null
  }
  // eslint-disable-next-line no-console
  logger.debug(`[setEndDate] Checkbox to ${checked}, end date is now: ${eventData.value.endDate}`)
  // eslint-disable-next-line no-console
  logger.debug(`[setEndDate] Start date remains: ${eventData.value.startDate}`)
  // eslint-disable-next-line no-console
  logger.debug(`[setEndDate] hasEndDate ref is now: ${hasEndDate.value}`)
}

watch(() => eventData.value.endDate, (val) => {
  if (!!val !== hasEndDate.value) { // Only update if different to prevent loops
    hasEndDate.value = !!val
    // eslint-disable-next-line no-console
    logger.debug(`[watch eventData.endDate] hasEndDate updated to: ${hasEndDate.value}`)
  }
})

const handleEndTimeInfo = (timeInfo: { originalHours: number, originalMinutes: number, formattedTime: string }) => {
  logger.debug('Received end time info from DatetimeComponent:', timeInfo)

  // Store the formatted time for display - only used for UI purposes
  displayedEndTime.value = timeInfo.formattedTime

  // Trust the DatetimeComponent to handle timezone conversion correctly
  // No additional conversion or correction is needed
}

// This function is intentionally removed as it's no longer used
// The DatetimeComponent now handles all timezone conversions correctly

/**
 * @testing
 * - Set `eventData.startDate` and `eventData.timeZone` directly in tests.
 * - Call `setEndDate(true)` to simulate enabling the end date.
 * - Use data-cy selectors for all user-facing inputs.
 */
defineExpose({
  eventData,
  setEndDate,
  sendNotifications,
  onPublish,
  scrollToFirstError,
  endDateError
})
</script>

<style scoped lang="scss">
.c-event-form-basic-component {
  max-width: 1200px;
}

.markdown-preview {
  min-height: 100px;
  max-height: 400px;
  overflow-y: auto;
  background-color: rgba(0, 0, 0, 0.02);
}

.description-preview {
  :deep(a) {
    color: var(--q-primary);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }

    &::after {
      display: none;
    }
  }

  :deep(img) {
    max-width: 100%;
    border-radius: 4px;
  }

  :deep(code) {
    background-color: rgba(0, 0, 0, 0.05);
    padding: 2px 4px;
    border-radius: 4px;
    font-family: monospace;
  }

  :deep(blockquote) {
    border-left: 4px solid var(--q-primary);
    margin-left: 0;
    padding-left: 16px;
    color: rgba(0, 0, 0, 0.7);
  }
}

/* Mobile responsive improvements */
@media (max-width: 768px) {
  .c-event-form-basic-component {
    /* Improve card spacing on mobile */
    :deep(.q-card) {
      margin-bottom: 16px !important;
    }

    /* Better form spacing */
    :deep(.q-form) {
      gap: 16px !important;
    }

    /* Make tabs more mobile-friendly */
    :deep(.q-tabs) {
      font-size: 14px;
    }

    /* Reduce padding in tab panels */
    :deep(.q-tab-panel) {
      padding: 8px !important;
    }

    /* Better button layout on mobile */
    .row.justify-end {
      flex-direction: column;
      gap: 8px;

      .q-btn {
        width: 100%;
      }
    }

    /* Make image upload more mobile-friendly */
    .row.items-center.q-col-gutter-md {
      flex-direction: column;
      gap: 16px;

      .col-12 {
        width: 100%;
      }
    }
  }
}
</style>
