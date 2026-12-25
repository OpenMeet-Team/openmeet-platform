import { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  // Sitemap routes - must be before main layout
  {
    path: '/sitemap.xml',
    name: 'SitemapPage',
    component: () => import('pages/SitemapPage.vue'),
    meta: { layout: false }
  },
  {
    path: '/sitemap',
    name: 'SitemapAlias',
    component: () => import('pages/SitemapPage.vue'),
    meta: { layout: false }
  },
  {
    path: '/',
    component: () => import('layouts/AppLayout.vue'),
    children: [
      { path: '', name: 'HomePage', component: () => import('pages/HomePage.vue') },
      { path: 'feed', name: 'FeedPage', component: () => import('pages/FeedPage.vue') },
      {
        path: 'events',
        children: [
          { path: '', name: 'EventsPage', component: () => import('pages/EventsPage.vue') },
          {
            path: 'create',
            name: 'CreateEventPage',
            redirect: to => ({ name: 'DashboardEventCreatePage', query: to.query })
          },
          { path: ':slug', name: 'EventPage', component: () => import('pages/EventPage.vue') },
          {
            path: ':slug/attendees',
            name: 'EventAttendeesPage',
            component: () => import('pages/event/EventAttendeesPage.vue')
          }
        ]
      },
      // Event series are no longer available; old series links land on a notice
      {
        path: 'event-series/:pathMatch(.*)*',
        name: 'EventSeriesUnavailablePage',
        component: () => import('pages/EventSeriesUnavailablePage.vue')
      },
      {
        path: 'groups',
        children: [
          { path: '', name: 'GroupsPage', component: () => import('pages/GroupsPage.vue') },
          { path: 'create', name: 'CreateGroupPage', redirect: { name: 'DashboardGroupCreatePage' }, meta: { requiresAuth: true } },
          {
            path: ':slug',
            name: 'GroupPage',
            redirect: { name: 'GroupAboutPage' },
            component: () => import('pages/GroupPage.vue'),
            children: [
              { path: '', name: 'GroupAboutPage', component: () => import('pages/group/GroupAboutPage.vue') },
              { path: 'events', name: 'GroupEventsPage', component: () => import('pages/group/GroupEventsPage.vue') },
              { path: 'members', name: 'GroupMembersPage', component: () => import('pages/group/GroupMembersPage.vue') },
              { path: 'chatroom', name: 'GroupChatroomPage', component: () => import('pages/group/GroupChatroomPage.vue') }
            ]
          }
        ]
      },
      { path: 'members/:slug([^/]+)', name: 'MemberPage', component: () => import('pages/MemberPage.vue') },
      { path: 'privacy', name: 'PrivacyPolicyPage', component: () => import('pages/PrivacyPolicyPage.vue') },
      { path: 'terms', name: 'TermsOfServicePage', component: () => import('pages/TermsOfServicePage.vue') },
      { path: 'support', name: 'SupportPage', component: () => import('pages/SupportPage.vue') },
      { path: 'support/thank-you', name: 'SupportThankYouPage', component: () => import('pages/SupportThankYouPage.vue') }
    ],
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    component: () => import('layouts/AppLayout.vue'),
    children: [
      { path: '', name: 'DashboardPage', component: () => import('pages/dashboard/DashboardPage.vue') },
      {
        path: 'events',
        children: [
          { path: '', name: 'DashboardEventsPage', component: () => import('pages/dashboard/DashboardEventsPage.vue') },
          { path: 'all', name: 'DashboardMyEventsPage', component: () => import('pages/dashboard/DashboardMyEventsPage.vue') },
          { path: 'create', name: 'DashboardEventCreatePage', component: () => import('pages/dashboard/DashboardEventCreatePage.vue') },
          { path: ':slug', name: 'DashboardEventPage', component: () => import('pages/dashboard/DashboardEventPage.vue') }
        ]
      },
      {
        path: 'groups',
        children: [
          { path: '', name: 'DashboardGroupsPage', component: () => import('pages/dashboard/group/DashboardGroupsPage.vue') },
          { path: 'all', name: 'DashboardMyGroupsPage', component: () => import('pages/dashboard/group/DashboardMyGroupsPage.vue') },
          // New groups are made in the new app; the gateway refuses them here as well
          { path: 'create', name: 'DashboardGroupCreatePage', beforeEnter: () => { window.location.href = 'https://openmeet.net/groups/new'; return false }, component: () => import('pages/dashboard/group/DashboardGroupCreatePage.vue') },
          { path: ':slug', name: 'DashboardGroupPage', component: () => import('pages/dashboard/group/DashboardGroupPage.vue') }
        ]
      },
      { path: 'profile', name: 'DashboardProfilePage', component: () => import('pages/dashboard/ProfilePage.vue') },
      { path: 'calendar-demo', name: 'CalendarDemoPage', component: () => import('pages/dashboard/CalendarDemoPage.vue') }
    ],
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    component: () => import('layouts/AppLayout.vue'),
    children: [
      { path: '', name: 'AdminPage', component: () => import('pages/admin/AdminPage.vue') },
      { path: 'bluesky-reset', name: 'BlueskyResetPage', component: () => import('pages/admin/BlueskyResetPage.vue') },
      { path: 'chatroom-management', name: 'ChatRoomAdminPage', component: () => import('pages/admin/ChatRoomAdminPage.vue') },
      { path: 'matrix-test', name: 'MatrixTestPage', component: () => import('pages/admin/MatrixTestPage.vue') }
    ],
    meta: { requiresAuth: true }
  },
  {
    path: '/auth',
    name: 'Auth',
    component: () => import('layouts/AuthLayout.vue'),
    children: [
      { path: 'google/callback', name: 'AuthGoogleCallbackPage', component: () => import('pages/auth/GoogleCallbackPage.vue') },
      { path: 'github/callback', name: 'AuthGithubCallbackPage', component: () => import('pages/auth/GithubCallbackPage.vue') },
      {
        path: 'bluesky/callback',
        name: 'AuthBlueskyCallbackPage',
        component: () => import('pages/auth/AuthBlueskyCallbackPage.vue')
      },
      {
        path: 'calendar/callback',
        name: 'CalendarCallbackPage',
        component: () => import('pages/auth/CalendarCallbackPage.vue')
      },
      {
        path: 'matrix/callback',
        name: 'AuthMatrixCallbackPage',
        component: () => import('pages/auth/MatrixCallbackPage.vue')
      },
      { path: 'login', name: 'AuthLoginPage', component: () => import('pages/auth/LoginPage.vue') },
      { path: 'register', name: 'AuthRegisterPage', component: () => import('pages/auth/RegisterPage.vue') },
      {
        path: 'forgot-password',
        name: 'AuthForgotPasswordPage',
        component: () => import('pages/auth/ForgotPasswordPage.vue')
      },
      {
        path: 'password-change',
        name: 'AuthPasswordChangePage',
        component: () => import('pages/auth/PasswordChangePage.vue')
      },
      {
        path: 'confirm-email',
        component: () => import('pages/auth/ConfirmEmailPage.vue'),
        name: 'AuthConfirmEmailPage'
      },
      {
        path: 'confirm-new-email',
        component: () => import('pages/auth/ConfirmNewEmailPage.vue'),
        name: 'AuthConfirmNewEmailPage'
      },
      {
        path: 'collect-email',
        component: () => import('pages/auth/CollectEmailPage.vue'),
        name: 'AuthCollectEmailPage'
      },
      {
        path: 'verify-email',
        component: () => import('pages/auth/VerifyEmailPage.vue'),
        name: 'VerifyEmailPage'
      },
      {
        path: 'token-login',
        component: () => import('pages/auth/TokenLoginPage.vue'),
        name: 'TokenLoginPage'
      }
    ],
    meta: { requiresAuth: false }
  },
  {
    path: '/auth/error',
    name: 'AuthErrorPage',
    component: () => import('pages/auth/ErrorPage.vue')
  },
  // AT URI resolution - redirects AT Protocol URIs to their OpenMeet pages
  {
    path: '/at/:did/:collection/:rkey',
    name: 'AtUriResolvePage',
    component: () => import('pages/AtUriResolvePage.vue'),
    meta: { requiresAuth: false }
  },
  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
