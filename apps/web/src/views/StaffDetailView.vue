<template>
  <div v-if="staff">
    <div class="flex items-center gap-4 mb-6">
      <Button icon="pi pi-arrow-left" text rounded @click="$router.back()" />
      <h1 class="text-2xl font-bold">
        {{ staff.rank }} {{ staff.lastName }} {{ staff.firstName }} {{ staff.middleName }}
      </h1>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold mb-4">Інформація</h2>
        <div class="space-y-3">
          <div><span class="text-surface-500">Прізвище:</span> {{ staff.lastName }}</div>
          <div><span class="text-surface-500">Ім'я:</span> {{ staff.firstName }}</div>
          <div><span class="text-surface-500">По батькові:</span> {{ staff.middleName }}</div>
          <div><span class="text-surface-500">Звання:</span> {{ staff.rank }}</div>
          <div><span class="text-surface-500">Примітки:</span> {{ staff.notes || '—' }}</div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold mb-4">Посада</h2>
        <div v-if="staff.currentPosition">
          <div><span class="text-surface-500">Назва:</span> {{ staff.currentPosition.title }}</div>
          <div><span class="text-surface-500">Підрозділ:</span> {{ staff.currentPosition.unit }}</div>
          <div><span class="text-surface-500">Код штатки:</span> {{ staff.currentPosition.staffListRef }}</div>
        </div>
        <div v-else class="text-surface-400">Не призначено</div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow p-6 mt-6">
      <h2 class="text-lg font-semibold mb-4">Закріплене майно</h2>
      <p class="text-surface-400">Буде реалізовано в Етапі 5</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import Button from 'primevue/button';
import { staffApi } from '@/api/staff';

const route = useRoute();
const staff = ref<any>(null);

onMounted(async () => {
  const { data } = await staffApi.getOne(route.params.id as string);
  staff.value = data;
});
</script>
