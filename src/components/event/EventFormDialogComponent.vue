<script setup lang="ts">

import EventFormComponent from '../event/EventFormBasicComponent.vue'
import { ref, defineEmits } from 'vue'
import { QDialog } from 'quasar'
import { EventEntity, GroupEntity } from '../../types'

interface Props {
  group?: GroupEntity
  initialDate?: string
}

defineProps<Props>()
const emit = defineEmits(['ok', 'hide'])

const dialogRef = ref<QDialog | null>(null)

const onEventCreated = (event: EventEntity) => {
  console.log('Event created in dialog, navigating to:', event)

  if (dialogRef.value) {
    dialogRef.value.hide()

    // Emit the event to parent component instead of navigating directly
    // This allows the parent to decide what happens next
    emit('ok', event)
  }
}

const onClose = () => {
  if (dialogRef.value) {
    dialogRef.value.hide()
    emit('hide')
  }
}
</script>

<template>
  <q-dialog ref="dialogRef" class="c-event-form-dialog-component" data-cy="event-form-dialog">
    <q-card class="full-width q-pa-md event-form-card" style="max-width: 500px">
      <div class="row q-mb-xl">
        <h1 class="text-h4 q-my-none">Create an event</h1>
      </div>

      <EventFormComponent
        :group="group"
        :initial-date="initialDate"
        @created="onEventCreated"
        @close="onClose"
      />
    </q-card>
  </q-dialog>
</template>

<style scoped lang="scss">
.event-form-card {
  border-radius: 24px;
}
</style>
