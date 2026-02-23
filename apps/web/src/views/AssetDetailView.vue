<template>
  <div v-if="asset">
    <!-- Breadcrumb -->
    <div class="breadcrumb">
      <router-link to="/" class="breadcrumb-link">Каталог</router-link>
      <i class="pi pi-chevron-right breadcrumb-sep" />
      <span class="breadcrumb-current">{{ asset.name }}</span>
    </div>

    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <h1 class="text-2xl font-bold" style="color: #1A1A1A">{{ asset.name }}</h1>
      <Tag :severity="conditionSeverity(asset.condition)" :value="conditionLabel(asset.condition)" />
      <div class="flex gap-2 ml-auto" v-if="auth.isOperator">
        <Button label="Редагувати" icon="pi pi-pencil" severity="secondary" outlined size="small" @click="$router.push(`/assets/${asset.id}?edit=1`)" />
        <Button label="Передати" icon="pi pi-arrow-right-arrow-left" outlined size="small" @click="$router.push(`/?assign=${asset.id}`)" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Info card -->
      <div class="detail-card">
        <h2 class="detail-card-title">Деталі</h2>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-label">Серійний номер</span>
            <span class="detail-value">{{ asset.serialNumber || '—' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Інвентарний номер</span>
            <span class="detail-value">{{ asset.inventoryNumber || '—' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Категорія</span>
            <span class="detail-value">{{ asset.category?.name || '—' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Кількість</span>
            <span class="detail-value">{{ asset.quantity }} {{ asset.unitOfMeasure }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Стан</span>
            <span class="detail-value">{{ conditionLabel(asset.condition) }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Примітки</span>
            <span class="detail-value">{{ asset.notes || '—' }}</span>
          </div>
          <div class="detail-row" style="border: none">
            <span class="detail-label">Теги</span>
            <span class="detail-value">
              <span v-if="asset.tags?.length" class="flex flex-wrap gap-1">
                <span v-for="t in asset.tags" :key="t.id" class="tag-blue">{{ t.name }}</span>
              </span>
              <span v-else>—</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Assignment card -->
      <div class="detail-card">
        <h2 class="detail-card-title">Поточне закріплення</h2>
        <div v-if="activeAssignment" class="detail-rows">
          <div class="detail-row">
            <span class="detail-label">Тип</span>
            <span class="detail-value">{{ activeAssignment.assignType === 'person' ? 'ПІБ' : 'Посада' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">ID</span>
            <span class="detail-value">{{ activeAssignment.assignedToId }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Дата</span>
            <span class="detail-value">{{ new Date(activeAssignment.assignedAt).toLocaleDateString('uk') }}</span>
          </div>
          <div v-if="activeAssignment.notes" class="detail-row">
            <span class="detail-label">Примітки</span>
            <span class="detail-value">{{ activeAssignment.notes }}</span>
          </div>
          <div class="p-4" style="border: none" v-if="auth.isOperator">
            <Button label="Повернути" icon="pi pi-undo" severity="warning" size="small"
              @click="doUnassign" :loading="saving" />
          </div>
        </div>
        <div v-else class="p-4" style="color: #999">Не закріплено (на складі)</div>
      </div>
    </div>

    <!-- History timeline -->
    <div class="detail-card mt-6">
      <h2 class="detail-card-title">Історія передач</h2>
      <div v-if="asset.assignments?.length" class="timeline">
        <div v-for="(a, i) in sortedAssignments" :key="i" class="timeline-item">
          <div class="timeline-dot" />
          <div v-if="i < sortedAssignments.length - 1" class="timeline-line" />
          <div class="timeline-content">
            <div class="timeline-header">
              <span class="font-medium">{{ a.assignType === 'person' ? 'ПІБ' : 'Посада' }}: {{ a.assignedToId?.substring(0, 8) }}...</span>
              <span class="text-xs" style="color: #999">{{ new Date(a.assignedAt).toLocaleDateString('uk') }}</span>
            </div>
            <div class="text-sm" style="color: #666">
              {{ a.unassignedAt ? 'Повернуто ' + new Date(a.unassignedAt).toLocaleDateString('uk') : 'Активне' }}
              <span v-if="a.notes"> · {{ a.notes }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="p-4" style="color: #999">Немає записів</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { useAuthStore } from '@/stores/auth';
import { assetsApi } from '@/api/assets';

const auth = useAuthStore();
const route = useRoute();
const asset = ref<any>(null);
const saving = ref(false);

const activeAssignment = computed(() =>
  asset.value?.assignments?.find((a: any) => !a.unassignedAt)
);

const sortedAssignments = computed(() =>
  [...(asset.value?.assignments || [])].sort(
    (a: any, b: any) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime()
  )
);

const conditionOptions = [
  { label: 'Справний', value: 'serviceable' },
  { label: 'Обмежено справний', value: 'limited' },
  { label: 'Несправний', value: 'unserviceable' },
];

function conditionLabel(c: string) {
  return conditionOptions.find(o => o.value === c)?.label || c;
}

function conditionSeverity(c: string) {
  if (c === 'serviceable') return 'success';
  if (c === 'limited') return 'warn';
  return 'danger';
}

async function loadAsset() {
  const { data } = await assetsApi.getOne(route.params.id as string);
  asset.value = data;
}

async function doUnassign() {
  saving.value = true;
  try {
    await assetsApi.unassign(route.params.id as string);
    await loadAsset();
  } finally {
    saving.value = false;
  }
}

onMounted(loadAsset);
</script>

<style scoped>
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}
.breadcrumb-link {
  color: #2E7D32;
  text-decoration: none;
}
.breadcrumb-link:hover {
  text-decoration: underline;
}
.breadcrumb-sep {
  font-size: 0.625rem;
  color: #999;
}
.breadcrumb-current {
  color: #666;
}

.detail-card {
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.detail-card-title {
  font-size: 1rem;
  font-weight: 600;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #F0F0F0;
  margin: 0;
}

.detail-rows {
  /* structured rows */
}

.detail-row {
  display: flex;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid #F0F0F0;
}

.detail-label {
  width: 180px;
  min-width: 180px;
  color: #666;
  font-size: 0.875rem;
}

.detail-value {
  color: #1A1A1A;
  font-size: 0.875rem;
}

.tag-blue {
  display: inline-block;
  background: #E3F2FD;
  color: #1976D2;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Timeline */
.timeline {
  padding: 1rem 1.25rem;
}

.timeline-item {
  position: relative;
  padding-left: 1.5rem;
  padding-bottom: 1.25rem;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-dot {
  position: absolute;
  left: 0;
  top: 0.25rem;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #2E7D32;
}

.timeline-line {
  position: absolute;
  left: 4px;
  top: 14px;
  bottom: 0;
  width: 2px;
  background: #C8E6C9;
}

.timeline-content {
  min-height: 2rem;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.125rem;
}
</style>
