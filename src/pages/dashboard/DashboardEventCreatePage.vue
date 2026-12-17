<template>
  <q-page padding class="q-mx-auto q-px-md q-px-lg-xl" style="max-width: 1200px;">
    <DashboardTitle defaultBack label="Create New Event" />

    <EventFormComponent class="col"
      :group="preselectedGroup"
      :initial-date="route.query.date as string"
      :duplicate-event-slug="route.query.duplicate as string"
      @created="onEventCreated"
      @close="onClose" />
  </q-page>
</template>

<script setup lang="ts">
import EventFormComponent from '../../components/event/EventFormBasicComponent.vue'
import { useRouter, useRoute } from 'vue-router'
import DashboardTitle from '../../components/dashboard/DashboardTitle.vue'
import { EventEntity, GroupEntity } from '../../types'
import { ref, onMounted } from 'vue'
import { groupsApi } from '../../api/groups'
import { useNavigation } from '../../composables/useNavigation'

const router = useRouter()
const route = useRoute()
const { goBack } = useNavigation()
const preselectedGroup = ref<GroupEntity | undefined>()

// Load preselected group if groupSlug is provided in query
onMounted(async () => {
  const groupSlug = route.query.groupSlug as string
  if (groupSlug) {
    try {
      const response = await groupsApi.getBySlug(groupSlug)
      preselectedGroup.value = response.data
    } catch (error) {
      console.error('Failed to load preselected group:', error)
    }
  }
})

// Handle when a regular event is created
const onEventCreated = (event: EventEntity) => {
  console.log('Event created, navigating to:', event)
  if (event && event.slug) {
    // Drafts go to edit page, published events go to view page
    if (event.status === 'draft') {
      router.push({ name: 'DashboardEventPage', params: { slug: event.slug } })
    } else {
      router.push({ name: 'EventPage', params: { slug: event.slug } })
    }
  } else {
    console.error('Cannot navigate: event is missing slug property', event)
  }
}

// Handle when user closes/cancels the form
const onClose = () => {
  goBack({ name: 'DashboardEventsPage' })
}
</script>
