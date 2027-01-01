<template>
  <q-banner
    v-if="!dismissed"
    class="bg-deep-purple-9 text-white"
    dense
    data-cy="new-openmeet-banner"
  >
    <div class="row items-center justify-between no-wrap full-width">
      <div>
        Keep using this site until your group moves.
        <a
          :href="NEW_SITE"
          target="_blank"
          rel="noopener"
          class="text-white"
          data-cy="new-openmeet-banner-link"
        >Explore or start a new group at openmeet.net</a>
      </div>
      <q-btn
        flat
        no-caps
        dense
        class="q-ml-md q-px-sm"
        label="Dismiss"
        color="white"
        data-cy="new-openmeet-banner-dismiss"
        @click="onDismiss"
      />
    </div>
  </q-banner>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const NEW_SITE = 'https://openmeet.net'
const COOKIE_NAME = 'om_openmeet_open_banner_dismissed'

const dismissed = ref(
  document.cookie.split(';').some(c => c.trim().startsWith(COOKIE_NAME + '='))
)

const onDismiss = () => {
  document.cookie = `${COOKIE_NAME}=true; path=/; max-age=31536000; SameSite=Lax`
  dismissed.value = true
}
</script>
