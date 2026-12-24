<template>
  <q-layout view="hHh LpR fFf">
    <DashboardHeaderComponent/>
    <DashboardDrawerComponent/>
    <q-page-container>
      <NewOpenMeetBanner />
      <router-view/>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import NewOpenMeetBanner from '../components/common/NewOpenMeetBanner.vue'
import DashboardDrawerComponent from 'components/dashboard/DashboardDrawerComponent.vue'
import DashboardHeaderComponent from 'components/header/DashboardHeaderComponent.vue'

defineOptions({
  name: 'DashboardLayout'
})
</script>
