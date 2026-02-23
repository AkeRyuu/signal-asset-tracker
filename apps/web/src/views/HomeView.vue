<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Каталог майна</h1>
      <div class="flex gap-2">
        <Button v-if="auth.isOperator" label="XLSX" icon="pi pi-file-excel" severity="success" outlined @click="doExportXlsx" />
        <Button v-if="auth.isOperator" label="DOCX" icon="pi pi-file-word" severity="info" outlined @click="doExportDocx" />
        <Button v-if="auth.isOperator" label="Додати майно" icon="pi pi-plus" @click="showCreate = true" />
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow p-4 mb-4">
      <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <IconField>
          <InputIcon class="pi pi-search" />
          <InputText v-model="filters.search" placeholder="Пошук..." class="w-full" @input="debouncedLoad" />
        </IconField>
        <Select v-model="filters.categoryId" :options="categories" optionLabel="name" optionValue="id"
          placeholder="Категорія" showClear class="w-full" @change="loadData" />
        <Select v-model="filters.condition" :options="conditionOptions" optionLabel="label" optionValue="value"
          placeholder="Стан" showClear class="w-full" @change="loadData" />
        <MultiSelect v-model="filters.tagIds" :options="tags" optionLabel="name" optionValue="id"
          placeholder="Теги" class="w-full" @change="loadData" />
      </div>
    </div>

    <DataTable :value="assets" :loading="loading" :lazy="true" :paginator="true"
      :rows="limit" :totalRecords="total" :rowsPerPageOptions="[25, 50, 100]"
      @page="onPage" @sort="onSort" stripedRows
      :pt="{
        headerRow: { style: 'background: #F0F0F0' },
        bodyRow: ({ context }: any) => ({ style: context.stripedRows ? 'background: #FAFAF8' : '' }),
        column: { bodyCell: { style: 'border-color: #EEEEEE' }, headerCell: { style: 'border-color: #EEEEEE; background: #F0F0F0' } },
      }">
      <Column field="name" header="Найменування" sortable>
        <template #body="{ data }">
          <router-link :to="`/assets/${data.id}`" class="text-primary-600 hover:underline">
            {{ data.name }}
          </router-link>
        </template>
      </Column>
      <Column header="Серійний / Інв." sortable field="serialNumber">
        <template #body="{ data }">
          <div>{{ data.serialNumber || '—' }}</div>
          <div class="text-xs text-surface-400">{{ data.inventoryNumber }}</div>
        </template>
      </Column>
      <Column header="Категорія">
        <template #body="{ data }">{{ data.category?.name || '—' }}</template>
      </Column>
      <Column header="Кількість" field="quantity" style="width: 100px">
        <template #body="{ data }">{{ data.quantity }} {{ data.unitOfMeasure }}</template>
      </Column>
      <Column header="Стан" field="condition" style="width: 130px">
        <template #body="{ data }">
          <Tag :severity="conditionSeverity(data.condition)" :value="conditionLabel(data.condition)" />
        </template>
      </Column>
      <Column header="Закріплено за">
        <template #body="{ data }">
          <span v-if="data.activeAssignment">
            {{ data.activeAssignment.assignType === 'person' ? 'ПІБ' : 'Посада' }}:
            {{ data.activeAssignment.assignedToId?.substring(0, 8) }}...
          </span>
          <span v-else class="text-surface-400">На складі</span>
        </template>
      </Column>
      <Column header="Теги" style="width: 200px">
        <template #body="{ data }">
          <div class="flex flex-wrap gap-1">
            <Tag v-for="t in data.tags" :key="t.id" :value="t.name" severity="info" />
          </div>
        </template>
      </Column>
      <Column header="Дії" style="width: 150px">
        <template #body="{ data }">
          <div class="flex gap-1">
            <Button icon="pi pi-eye" severity="info" text rounded size="small"
              @click="$router.push(`/assets/${data.id}`)" />
            <Button v-if="auth.isOperator" icon="pi pi-pencil" severity="warning" text rounded size="small"
              @click="openEdit(data)" />
            <Button v-if="auth.isOperator" icon="pi pi-arrow-right-arrow-left" severity="success" text rounded size="small"
              @click="openAssign(data)" title="Передати" />
          </div>
        </template>
      </Column>
    </DataTable>

    <!-- Create/Edit Dialog -->
    <Dialog v-model:visible="showCreate" :header="editingId ? 'Редагувати' : 'Додати майно'" modal class="w-full max-w-2xl">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-1">Найменування *</label>
          <InputText v-model="form.name" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Серійний номер</label>
          <InputText v-model="form.serialNumber" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Інвентарний номер</label>
          <InputText v-model="form.inventoryNumber" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Категорія</label>
          <Select v-model="form.categoryId" :options="categories" optionLabel="name" optionValue="id"
            placeholder="Оберіть" showClear class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Стан</label>
          <Select v-model="form.condition" :options="conditionOptions" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Кількість</label>
          <InputNumber v-model="form.quantity" :min="0" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Одиниця виміру</label>
          <InputText v-model="form.unitOfMeasure" class="w-full" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-1">Теги</label>
          <MultiSelect v-model="form.tagIds" :options="tags" optionLabel="name" optionValue="id"
            placeholder="Оберіть теги" class="w-full" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-1">Примітки</label>
          <Textarea v-model="form.notes" class="w-full" rows="2" />
        </div>
      </div>
      <template #footer>
        <Button label="Скасувати" severity="secondary" text @click="showCreate = false" />
        <Button :label="editingId ? 'Зберегти' : 'Створити'" @click="saveAsset" :loading="saving" />
      </template>
    </Dialog>

    <!-- Assign Dialog -->
    <Dialog v-model:visible="showAssign" header="Передати майно" modal class="w-full max-w-md">
      <div class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Тип</label>
          <Select v-model="assignForm.assignType" :options="assignTypeOptions" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">{{ assignForm.assignType === 'person' ? 'Особа' : 'Посада' }}</label>
          <Select v-model="assignForm.assignedToId"
            :options="assignForm.assignType === 'person' ? staffList : positionsList"
            :optionLabel="assignForm.assignType === 'person' ? 'fullName' : 'title'"
            optionValue="id" filter class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Примітки</label>
          <Textarea v-model="assignForm.notes" class="w-full" rows="2" />
        </div>
      </div>
      <template #footer>
        <Button label="Скасувати" severity="secondary" text @click="showAssign = false" />
        <Button label="Передати" @click="doAssign" :loading="saving" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select';
import MultiSelect from 'primevue/multiselect';
import Dialog from 'primevue/dialog';
import Textarea from 'primevue/textarea';
import Tag from 'primevue/tag';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import { useAuthStore } from '@/stores/auth';
import { assetsApi } from '@/api/assets';
import { categoriesApi } from '@/api/categories';
import { tagsApi } from '@/api/tags';
import { staffApi } from '@/api/staff';
import { positionsApi } from '@/api/positions';
import { exportApi, downloadBlob } from '@/api/export';

const auth = useAuthStore();

const assets = ref<any[]>([]);
const loading = ref(false);
const total = ref(0);
const page = ref(1);
const limit = ref(25);
const sortField = ref('a.name');
const sortOrder = ref<'ASC' | 'DESC'>('ASC');

const categories = ref<any[]>([]);
const tags = ref<any[]>([]);
const staffList = ref<any[]>([]);
const positionsList = ref<any[]>([]);

const filters = reactive({
  search: '',
  categoryId: null as string | null,
  condition: null as string | null,
  tagIds: [] as string[],
});

const showCreate = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const form = ref({
  name: '', serialNumber: '', inventoryNumber: '', categoryId: null as string | null,
  quantity: 1, unitOfMeasure: 'шт', condition: 'serviceable', notes: '', tagIds: [] as string[],
});

const showAssign = ref(false);
const assigningAssetId = ref('');
const assignForm = ref({ assignType: 'person', assignedToId: '', notes: '' });

const conditionOptions = [
  { label: 'Справний', value: 'serviceable' },
  { label: 'Обмежено справний', value: 'limited' },
  { label: 'Несправний', value: 'unserviceable' },
];

const assignTypeOptions = [
  { label: 'Особа (ПІБ)', value: 'person' },
  { label: 'Посада', value: 'position' },
];

function conditionLabel(c: string) {
  return conditionOptions.find(o => o.value === c)?.label || c;
}

function conditionSeverity(c: string) {
  if (c === 'serviceable') return 'success';
  if (c === 'limited') return 'warn';
  return 'danger';
}

let debounceTimer: any;
function debouncedLoad() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; loadData(); }, 300);
}

async function loadData() {
  loading.value = true;
  try {
    const params: any = { page: page.value, limit: limit.value, sortBy: sortField.value, sortOrder: sortOrder.value };
    if (filters.search) params.search = filters.search;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.condition) params.condition = filters.condition;
    if (filters.tagIds.length) params.tagIds = filters.tagIds.join(',');
    const { data } = await assetsApi.getAll(params);
    assets.value = data.data;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

function onPage(event: any) {
  page.value = event.page + 1;
  limit.value = event.rows;
  loadData();
}

function onSort(event: any) {
  sortField.value = event.sortField || 'a.name';
  sortOrder.value = event.sortOrder === 1 ? 'ASC' : 'DESC';
  loadData();
}

function openEdit(asset: any) {
  editingId.value = asset.id;
  form.value = {
    name: asset.name, serialNumber: asset.serialNumber, inventoryNumber: asset.inventoryNumber,
    categoryId: asset.categoryId, quantity: Number(asset.quantity), unitOfMeasure: asset.unitOfMeasure,
    condition: asset.condition, notes: asset.notes, tagIds: asset.tags?.map((t: any) => t.id) || [],
  };
  showCreate.value = true;
}

async function saveAsset() {
  saving.value = true;
  try {
    if (editingId.value) {
      await assetsApi.update(editingId.value, form.value);
    } else {
      await assetsApi.create(form.value);
    }
    showCreate.value = false;
    editingId.value = null;
    await loadData();
  } finally {
    saving.value = false;
  }
}

function openAssign(asset: any) {
  assigningAssetId.value = asset.id;
  assignForm.value = { assignType: 'person', assignedToId: '', notes: '' };
  showAssign.value = true;
}

async function doAssign() {
  saving.value = true;
  try {
    await assetsApi.assign(assigningAssetId.value, assignForm.value);
    showAssign.value = false;
    await loadData();
  } finally {
    saving.value = false;
  }
}

async function loadMeta() {
  const [catRes, tagRes, staffRes, posRes] = await Promise.all([
    categoriesApi.getAll(),
    tagsApi.getAll(),
    staffApi.getAll({ limit: 1000 }),
    positionsApi.getAll({ limit: 1000 }),
  ]);
  categories.value = catRes.data;
  tags.value = tagRes.data;
  staffList.value = staffRes.data.data.map((s: any) => ({
    ...s,
    fullName: `${s.rank} ${s.lastName} ${s.firstName} ${s.middleName}`.trim(),
  }));
  positionsList.value = posRes.data.data;
}

function getExportParams() {
  const params: any = {};
  if (filters.search) params.search = filters.search;
  if (filters.categoryId) params.categoryId = filters.categoryId;
  if (filters.condition) params.condition = filters.condition;
  if (filters.tagIds.length) params.tagIds = filters.tagIds.join(',');
  return params;
}

async function doExportXlsx() {
  const { data } = await exportApi.downloadXlsx(getExportParams());
  downloadBlob(data, `assets_${Date.now()}.xlsx`);
}

async function doExportDocx() {
  const { data } = await exportApi.downloadDocx(getExportParams());
  downloadBlob(data, `assets_${Date.now()}.docx`);
}

onMounted(async () => {
  await loadMeta();
  await loadData();
});
</script>
