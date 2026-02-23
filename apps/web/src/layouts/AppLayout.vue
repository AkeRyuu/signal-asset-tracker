<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="sidebar-logo">
        SAT
      </div>
      <nav class="sidebar-nav">
        <ul class="nav-list">
          <li>
            <router-link to="/" class="nav-link" active-class="nav-active">
              <i class="pi pi-box nav-icon" />Каталог майна
            </router-link>
          </li>
          <li>
            <router-link to="/staff" class="nav-link" active-class="nav-active">
              <i class="pi pi-users nav-icon" />Особовий склад
            </router-link>
          </li>
          <li>
            <router-link to="/positions" class="nav-link" active-class="nav-active">
              <i class="pi pi-briefcase nav-icon" />Посади
            </router-link>
          </li>
          <li v-if="auth.isOperator">
            <router-link to="/import/distribution" class="nav-link" active-class="nav-active">
              <i class="pi pi-upload nav-icon" />Імпорт роздатки
            </router-link>
          </li>
          <li v-if="auth.isOperator">
            <router-link to="/import/staff-list" class="nav-link" active-class="nav-active">
              <i class="pi pi-upload nav-icon" />Імпорт штатки
            </router-link>
          </li>
          <li v-if="auth.isAdmin">
            <router-link to="/categories" class="nav-link" active-class="nav-active">
              <i class="pi pi-sitemap nav-icon" />Категорії
            </router-link>
          </li>
          <li v-if="auth.isAdmin">
            <router-link to="/users" class="nav-link" active-class="nav-active">
              <i class="pi pi-user-edit nav-icon" />Користувачі
            </router-link>
          </li>
          <li v-if="auth.isAdmin">
            <router-link to="/audit" class="nav-link" active-class="nav-active">
              <i class="pi pi-history nav-icon" />Журнал дій
            </router-link>
          </li>
        </ul>
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-divider" />
        <div class="sidebar-user">
          <div class="sidebar-username">{{ auth.user?.displayName }}</div>
          <button class="sidebar-logout" @click="handleLogout">
            <i class="pi pi-sign-out nav-icon" />Вийти
          </button>
        </div>
      </div>
    </aside>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

onMounted(async () => {
  await auth.fetchProfile();
});

function handleLogout() {
  auth.logout();
  router.push('/login');
}
</script>

<style scoped>
.app-shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 250px;
  min-width: 250px;
  background: #1B5E20;
  color: white;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sidebar-logo {
  padding: 1rem 1.25rem;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 2px;
  border-bottom: 1px solid #2E7D32;
}

.sidebar-nav {
  flex: 1;
  padding: 0.5rem;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  transition: background 0.15s;
}
.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}
.nav-active {
  background: #2E7D32;
  color: white;
}

.nav-icon {
  margin-right: 0.5rem;
}

.sidebar-footer {
  margin-top: auto;
}

.sidebar-divider {
  border-top: 1px solid #2E7D32;
}

.sidebar-user {
  padding: 0.75rem 1rem;
}

.sidebar-username {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 0.5rem;
}

.sidebar-logout {
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.7);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.875rem;
  padding: 0.375rem 0;
}
.sidebar-logout:hover {
  color: white;
}

.main-content {
  flex: 1;
  overflow: auto;
  padding: 1.5rem;
  background: #F5F5F0;
}
</style>
