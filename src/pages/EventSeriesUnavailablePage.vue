<template>
  <q-page padding class="q-mx-auto" style="max-width: 1201px">
    <NoContentComponent
      data-cy="event-series-unavailable"
      icon="sym_r_event_busy"
      label="Event series are no longer available."
      button-label="Go to events"
      :to="{ name: 'EventsPage' }"
    />
  </q-page>
</template>

<script setup lang="ts">
import { useMeta } from 'quasar'
import NoContentComponent from '../components/global/NoContentComponent.vue'

useMeta({
  title: 'Event series are no longer available'
})
</script>
