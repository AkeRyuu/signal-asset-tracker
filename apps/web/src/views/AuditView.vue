<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Журнал дій</h1>

    <div class="bg-white rounded-lg shadow p-4 mb-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Select v-model="filters.entityType" :options="entityTypes" optionLabel="label" optionValue="value"
          placeholder="Тип сутності" showClear class="w-full" @change="loadData" />
        <Select v-model="filters.action" :options="actions" optionLabel="label" optionValue="value"
          placeholder="Дія" showClear class="w-full" @change="loadData" />
        <DatePicker v-model="filters.dateFrom" placeholder="Від" class="w-full" @date-select="loadData" showIcon />
        <DatePicker v-model="filters.dateTo" placeholder="До" class="w-full" @date-select="loadData" showIcon />
      </div>
    </div>

    <DataTable :value="logs" :loading="loading" :lazy="true" :paginator="true"
      :rows="limit" :totalRecords="total" @page="onPage" stripedRows>
      <Column header="Час" style="width: 180px">
        <template #body="{ data }">
          {{ new Date(data.timestamp).toLocaleString('uk') }}
        </template>
      </Column>
      <Column field="entityType" header="Сутність" style="width: 120px" />
      <Column field="action" header="Дія" style="width: 120px">
        <template #body="{ data }">
          <Tag :severity="actionSeverity(data.action)" :value="data.action" />
        </template>
      </Column>
      <Column field="entityId" header="ID сутності" style="width: 300px">
        <template #body="{ data }">
          <span class="text-xs font-mono">{{ data.entityId }}</span>
        </template>
      </Column>
      <Column header="Користувач">
        <template #body="{ data }">
          {{ data.user?.displayName || data.userId || '—' }}
        </template>
      </Column>
      <Column header="Зміни" style="width: 200px">
        <template #body="{ data }">
          <Button label="Деталі" text size="small" @click="selectedLog = data; showDetails = true" />
        </template>
      </Column>
    </DataTable>

    <Dialog v-model:visible="showDetails" header="Деталі зміни" modal class="w-full max-w-2xl">
      <pre v-if="selectedLog" class="bg-surface-100 p-4 rounded text-xs overflow-auto max-h-96">{{ JSON.stringify(selectedLog.changes, null, 2) }}</pre>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Select from 'primevue/select';
import DatePicker from 'primevue/datepicker';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import Dialog from 'primevue/dialog';
import { auditApi } from '@/api/audit';

const logs = ref<any[]>([]);
const loading = ref(false);
const total = ref(0);
const page = ref(1);
const limit = ref(25);
const showDetails = ref(false);
const selectedLog = ref<any>(null);

const filters = ref({
  entityType: null as string | null,
  action: null as string | null,
  dateFrom: null as Date | null,
  dateTo: null as Date | null,
});

const entityTypes = [
  { label: 'Майно', value: 'asset' },
  { label: 'Передача', value: 'assignment' },
  { label: 'Особа', value: 'staff' },
  { label: 'Посада', value: 'position' },
  { label: 'Категорія', value: 'category' },
  { label: 'Тег', value: 'tag' },
  { label: 'Користувач', value: 'user' },
  { label: 'Імпорт', value: 'import' },
];

const actions = [
  { label: 'Створення', value: 'create' },
  { label: 'Оновлення', value: 'update' },
  { label: 'Видалення', value: 'delete' },
  { label: 'Передача', value: 'assign' },
  { label: 'Повернення', value: 'unassign' },
  { label: 'Імпорт', value: 'import' },
];

function actionSeverity(action: string) {
  if (action === 'create') return 'success';
  if (action === 'update') return 'info';
  if (action === 'delete') return 'danger';
  if (action === 'assign' || action === 'unassign') return 'warn';
  return 'secondary';
}

async function loadData() {
  loading.value = true;
  try {
    const params: any = { page: page.value, limit: limit.value };
    if (filters.value.entityType) params.entityType = filters.value.entityType;
    if (filters.value.action) params.action = filters.value.action;
    if (filters.value.dateFrom) params.dateFrom = filters.value.dateFrom.toISOString();
    if (filters.value.dateTo) params.dateTo = filters.value.dateTo.toISOString();
    const { data } = await auditApi.getAll(params);
    logs.value = data.data;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

function onPage(event: any) {
  page.value = event.page + 1;
  loadData();
}

onMounted(loadData);
</script>
