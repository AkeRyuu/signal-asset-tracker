import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api/auth';

export interface UserProfile {
  id: string;
  login: string;
  role: string;
  displayName: string;
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));
  const user = ref<UserProfile | null>(null);

  const isAuthenticated = computed(() => !!token.value);
  const isAdmin = computed(() => user.value?.role === 'admin');
  const isOperator = computed(() => user.value?.role === 'operator' || user.value?.role === 'admin');

  async function login(loginStr: string, password: string) {
    const { data } = await authApi.login(loginStr, password);
    token.value = data.accessToken;
    localStorage.setItem('token', data.accessToken);
    await fetchProfile();
  }

  async function fetchProfile() {
    if (!token.value) return;
    try {
      const { data } = await authApi.getProfile();
      user.value = data;
    } catch {
      logout();
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  return { token, user, isAuthenticated, isAdmin, isOperator, login, fetchProfile, logout };
});
