<template>
  <q-page padding>
    <p>The terms are now at <a :href="NEW_ADDRESS">openmeet.net/terms</a>.</p>
  </q-page>
</template>

<script setup lang="ts">
const NEW_ADDRESS = 'https://openmeet.net/terms'

// Old links and emails still lead here. replace, so that Back doesn't return to this page.
window.location.replace(NEW_ADDRESS)
</script>
