<template>
  <q-banner
    v-if="!dismissed"
    class="bg-deep-purple-9 text-white"
    dense
    data-cy="new-openmeet-banner"
  >
    <div class="row items-center justify-between no-wrap full-width">
      <a
        :href="POST_URL"
        target="_blank"
        rel="noopener"
        class="text-white"
        data-cy="new-openmeet-banner-link"
      >A new OpenMeet opens soon: what changes for you</a>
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

const POST_URL = 'https://openmeet.net/a-new-openmeet'
const COOKIE_NAME = 'om_new_openmeet_banner_dismissed'

const dismissed = ref(
  document.cookie.split(';').some(c => c.trim().startsWith(COOKIE_NAME + '='))
)

const onDismiss = () => {
  document.cookie = `${COOKIE_NAME}=true; path=/; max-age=31536000; SameSite=Lax`
  dismissed.value = true
}
</script>
