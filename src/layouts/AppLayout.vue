<template>
  <q-layout view="hhh LpR ffr">
    <AppHeaderComponent />
    <q-page-container>
      <NewOpenMeetBanner />
      <VerifyEmailBanner />
      <AccountAlertsBanner />
      <AnalyticsBanner />
      <router-view />
    </q-page-container>
    <AppFooterComponent />
  </q-layout>
</template>

<script setup lang="ts">
import AppHeaderComponent from '../components/header/AppHeaderComponent.vue'
import AppFooterComponent from '../components/footer/AppFooterComponent.vue'
import NewOpenMeetBanner from '../components/common/NewOpenMeetBanner.vue'
import VerifyEmailBanner from '../components/auth/VerifyEmailBanner.vue'
import AnalyticsBanner from '../components/common/AnalyticsBanner.vue'
import AccountAlertsBanner from '../components/common/AccountAlertsBanner.vue'

defineOptions({
  name: 'AppLayout'
})
</script>

<style lang="scss">
.footer {
  position: relative;
  z-index: 1;
  margin-top: 0 !important;
}

.q-page {
  padding-bottom: 0 !important;
  min-height: calc(100vh - 500px) !important;
}
</style>
