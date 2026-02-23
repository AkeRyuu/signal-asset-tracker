<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Особовий склад</h1>
      <Button v-if="auth.isOperator" label="Додати" icon="pi pi-plus" @click="showCreate = true" />
    </div>

    <div class="mb-4">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="search" placeholder="Пошук за ПІБ, званням..." class="w-full md:w-96" @input="debouncedLoad" />
      </IconField>
    </div>

    <DataTable :value="staff" :loading="loading" :lazy="true" :paginator="true" :rows="limit"
      :totalRecords="total" @page="onPage" stripedRows>
      <Column field="lastName" header="Прізвище" />
      <Column field="firstName" header="Ім'я" />
      <Column field="middleName" header="По батькові" />
      <Column field="rank" header="Звання" />
      <Column header="Посада">
        <template #body="{ data }">
          {{ data.currentPosition?.title || '—' }}
        </template>
      </Column>
      <Column header="Дії" style="width: 120px">
        <template #body="{ data }">
          <div class="flex gap-2">
            <Button icon="pi pi-eye" severity="info" text rounded size="small"
              @click="$router.push(`/staff/${data.id}`)" />
            <Button v-if="auth.isOperator" icon="pi pi-pencil" severity="warning" text rounded size="small"
              @click="editStaff(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <Dialog v-model:visible="showCreate" :header="editingId ? 'Редагувати' : 'Додати особу'" modal class="w-full max-w-lg">
      <div class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Прізвище *</label>
          <InputText v-model="form.lastName" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Ім'я *</label>
          <InputText v-model="form.firstName" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">По батькові</label>
          <InputText v-model="form.middleName" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Звання</label>
          <InputText v-model="form.rank" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Примітки</label>
          <Textarea v-model="form.notes" class="w-full" rows="3" />
        </div>
      </div>
      <template #footer>
        <Button label="Скасувати" severity="secondary" text @click="showCreate = false" />
        <Button :label="editingId ? 'Зберегти' : 'Створити'" @click="saveStaff" :loading="saving" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Dialog from 'primevue/dialog';
import Textarea from 'primevue/textarea';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import { useAuthStore } from '@/stores/auth';
import { staffApi } from '@/api/staff';

const auth = useAuthStore();
const staff = ref<any[]>([]);
const loading = ref(false);
const search = ref('');
const page = ref(1);
const limit = ref(25);
const total = ref(0);
const showCreate = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const form = ref({ lastName: '', firstName: '', middleName: '', rank: '', notes: '' });

let debounceTimer: any;
function debouncedLoad() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; loadData(); }, 300);
}

async function loadData() {
  loading.value = true;
  try {
    const { data } = await staffApi.getAll({ search: search.value || undefined, page: page.value, limit: limit.value });
    staff.value = data.data;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

function onPage(event: any) {
  page.value = event.page + 1;
  loadData();
}

function editStaff(s: any) {
  editingId.value = s.id;
  form.value = { lastName: s.lastName, firstName: s.firstName, middleName: s.middleName, rank: s.rank, notes: s.notes };
  showCreate.value = true;
}

async function saveStaff() {
  saving.value = true;
  try {
    if (editingId.value) {
      await staffApi.update(editingId.value, form.value);
    } else {
      await staffApi.create(form.value);
    }
    showCreate.value = false;
    editingId.value = null;
    form.value = { lastName: '', firstName: '', middleName: '', rank: '', notes: '' };
    await loadData();
  } finally {
    saving.value = false;
  }
}

onMounted(loadData);
</script>
