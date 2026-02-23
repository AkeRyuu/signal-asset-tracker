<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-emblem">СЗ</div>
      <h1 class="login-title">Система обліку майна</h1>
      <p class="login-subtitle">Вузол зв'язку</p>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="mb-4">
          <InputText v-model="login" class="login-input" placeholder="Логін" />
        </div>
        <div class="mb-5">
          <Password v-model="password" class="login-input" :feedback="false" toggle-mask placeholder="Пароль" />
        </div>
        <Message v-if="error" severity="error" class="mb-4">{{ error }}</Message>
        <button type="submit" class="login-button" :disabled="loading">
          <i v-if="loading" class="pi pi-spinner pi-spin mr-2" />
          Увійти
        </button>
      </form>

      <div class="login-footer">Signal Asset Tracker v1.0</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Message from 'primevue/message';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const login = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function handleLogin() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(login.value, password.value);
    router.push('/');
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Помилка входу';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #F5F5F0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 360px;
}

.login-emblem {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #2E7D32;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1.25rem;
}

.login-title {
  font-size: 1.375rem;
  font-weight: 700;
  color: #1A1A1A;
  margin: 0 0 0.25rem;
}

.login-subtitle {
  font-size: 0.875rem;
  color: #666666;
  margin: 0 0 2rem;
}

.login-form {
  width: 100%;
}

.login-input {
  width: 100%;
}

.login-input :deep(input) {
  width: 100%;
  border: 1px solid #DDD;
  border-radius: 8px;
}

.login-button {
  width: 100%;
  height: 48px;
  background: #2E7D32;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.login-button:hover:not(:disabled) {
  background: #1B5E20;
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-footer {
  margin-top: 3rem;
  font-size: 0.75rem;
  color: #999;
}
</style>
