<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Посади</h1>
      <Button v-if="auth.isOperator" label="Додати" icon="pi pi-plus" @click="showCreate = true" />
    </div>

    <div class="mb-4">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="search" placeholder="Пошук за назвою, підрозділом..." class="w-full md:w-96" @input="debouncedLoad" />
      </IconField>
    </div>

    <DataTable :value="positions" :loading="loading" :lazy="true" :paginator="true" :rows="limit"
      :totalRecords="total" @page="onPage" stripedRows>
      <Column field="title" header="Назва посади" />
      <Column field="unit" header="Підрозділ" />
      <Column field="staffListRef" header="Код штатки" />
      <Column header="Особа">
        <template #body="{ data }">
          <template v-if="data.currentPerson">
            {{ data.currentPerson.rank }} {{ data.currentPerson.lastName }} {{ data.currentPerson.firstName?.[0] }}.{{ data.currentPerson.middleName?.[0] }}.
          </template>
          <span v-else class="text-surface-400">Вакантна</span>
        </template>
      </Column>
      <Column header="Дії" style="width: 100px">
        <template #body="{ data }">
          <Button v-if="auth.isOperator" icon="pi pi-pencil" severity="warning" text rounded size="small"
            @click="editPosition(data)" />
        </template>
      </Column>
    </DataTable>

    <Dialog v-model:visible="showCreate" :header="editingId ? 'Редагувати посаду' : 'Додати посаду'" modal class="w-full max-w-lg">
      <div class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Назва посади *</label>
          <InputText v-model="form.title" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Підрозділ</label>
          <InputText v-model="form.unit" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Код штатки</label>
          <InputText v-model="form.staffListRef" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Скасувати" severity="secondary" text @click="showCreate = false" />
        <Button :label="editingId ? 'Зберегти' : 'Створити'" @click="savePosition" :loading="saving" />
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
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import { useAuthStore } from '@/stores/auth';
import { positionsApi } from '@/api/positions';

const auth = useAuthStore();
const positions = ref<any[]>([]);
const loading = ref(false);
const search = ref('');
const page = ref(1);
const limit = ref(25);
const total = ref(0);
const showCreate = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const form = ref({ title: '', unit: '', staffListRef: '' });

let debounceTimer: any;
function debouncedLoad() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; loadData(); }, 300);
}

async function loadData() {
  loading.value = true;
  try {
    const { data } = await positionsApi.getAll({ search: search.value || undefined, page: page.value, limit: limit.value });
    positions.value = data.data;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

function onPage(event: any) {
  page.value = event.page + 1;
  loadData();
}

function editPosition(p: any) {
  editingId.value = p.id;
  form.value = { title: p.title, unit: p.unit, staffListRef: p.staffListRef };
  showCreate.value = true;
}

async function savePosition() {
  saving.value = true;
  try {
    if (editingId.value) {
      await positionsApi.update(editingId.value, form.value);
    } else {
      await positionsApi.create(form.value);
    }
    showCreate.value = false;
    editingId.value = null;
    form.value = { title: '', unit: '', staffListRef: '' };
    await loadData();
  } finally {
    saving.value = false;
  }
}

onMounted(loadData);
</script>
