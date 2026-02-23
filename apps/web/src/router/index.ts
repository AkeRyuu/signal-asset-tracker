import { createRouter, createWebHistory } from 'vue-router';
import { Role } from '@sat/shared';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/views/HomeView.vue'),
      },
      {
        path: 'staff',
        name: 'staff',
        component: () => import('@/views/StaffListView.vue'),
      },
      {
        path: 'staff/:id',
        name: 'staff-detail',
        component: () => import('@/views/StaffDetailView.vue'),
      },
      {
        path: 'positions',
        name: 'positions',
        component: () => import('@/views/PositionsView.vue'),
      },
      {
        path: 'assets/:id',
        name: 'asset-detail',
        component: () => import('@/views/AssetDetailView.vue'),
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('@/views/CategoriesView.vue'),
        meta: { roles: [Role.ADMIN] },
      },
      {
        path: 'import/distribution',
        name: 'import-distribution',
        component: () => import('@/views/ImportDistributionView.vue'),
        meta: { roles: [Role.OPERATOR, Role.ADMIN] },
      },
      {
        path: 'import/staff-list',
        name: 'import-staff-list',
        component: () => import('@/views/ImportStaffListView.vue'),
        meta: { roles: [Role.OPERATOR, Role.ADMIN] },
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('@/views/UsersView.vue'),
        meta: { roles: [Role.ADMIN] },
      },
      {
        path: 'audit',
        name: 'audit',
        component: () => import('@/views/AuditView.vue'),
        meta: { roles: [Role.ADMIN] },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const token = localStorage.getItem('token');
  if (to.meta.public) return true;
  if (!token) return '/login';
  return true;
});

export default router;
