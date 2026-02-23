<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Користувачі</h1>
      <Button label="Додати" icon="pi pi-plus" @click="openCreate" />
    </div>

    <DataTable :value="users" :loading="loading" stripedRows>
      <Column field="login" header="Логін" />
      <Column field="displayName" header="Ім'я" />
      <Column field="role" header="Роль">
        <template #body="{ data }">
          <Tag :severity="roleSeverity(data.role)" :value="roleLabel(data.role)" />
        </template>
      </Column>
      <Column header="Статус">
        <template #body="{ data }">
          <Tag :severity="data.isActive ? 'success' : 'danger'" :value="data.isActive ? 'Активний' : 'Заблокований'" />
        </template>
      </Column>
      <Column header="Створено">
        <template #body="{ data }">{{ new Date(data.createdAt).toLocaleDateString('uk') }}</template>
      </Column>
      <Column header="Дії" style="width: 180px">
        <template #body="{ data }">
          <div class="flex gap-2">
            <Button icon="pi pi-pencil" severity="warning" text rounded size="small" @click="openEdit(data)" />
            <Button :icon="data.isActive ? 'pi pi-lock' : 'pi pi-lock-open'"
              :severity="data.isActive ? 'danger' : 'success'" text rounded size="small"
              @click="toggleActive(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <Dialog v-model:visible="showDialog" :header="editingId ? 'Редагувати' : 'Новий користувач'" modal class="w-full max-w-md">
      <div class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Логін *</label>
          <InputText v-model="form.login" class="w-full" :disabled="!!editingId" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">{{ editingId ? 'Новий пароль (залиште порожнім)' : 'Пароль *' }}</label>
          <Password v-model="form.password" class="w-full" :feedback="false" toggle-mask />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Ім'я для відображення *</label>
          <InputText v-model="form.displayName" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Роль *</label>
          <Select v-model="form.role" :options="roleOptions" optionLabel="label" optionValue="value" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Скасувати" severity="secondary" text @click="showDialog = false" />
        <Button :label="editingId ? 'Зберегти' : 'Створити'" @click="saveUser" :loading="saving" />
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
import Password from 'primevue/password';
import Select from 'primevue/select';
import Tag from 'primevue/tag';
import Dialog from 'primevue/dialog';
import { usersApi } from '@/api/users';

const users = ref<any[]>([]);
const loading = ref(false);
const showDialog = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const form = ref({ login: '', password: '', displayName: '', role: 'operator' });

const roleOptions = [
  { label: 'Клієнт', value: 'client' },
  { label: 'Оператор', value: 'operator' },
  { label: 'Адмін', value: 'admin' },
];

function roleLabel(r: string) {
  return roleOptions.find(o => o.value === r)?.label || r;
}

function roleSeverity(r: string) {
  if (r === 'admin') return 'danger';
  if (r === 'operator') return 'warn';
  return 'info';
}

async function loadData() {
  loading.value = true;
  try {
    const { data } = await usersApi.getAll();
    users.value = data;
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.value = { login: '', password: '', displayName: '', role: 'operator' };
  showDialog.value = true;
}

function openEdit(user: any) {
  editingId.value = user.id;
  form.value = { login: user.login, password: '', displayName: user.displayName, role: user.role };
  showDialog.value = true;
}

async function saveUser() {
  saving.value = true;
  try {
    if (editingId.value) {
      const dto: any = { displayName: form.value.displayName, role: form.value.role };
      if (form.value.password) dto.password = form.value.password;
      await usersApi.update(editingId.value, dto);
    } else {
      await usersApi.create(form.value);
    }
    showDialog.value = false;
    await loadData();
  } finally {
    saving.value = false;
  }
}

async function toggleActive(user: any) {
  await usersApi.update(user.id, { isActive: !user.isActive });
  await loadData();
}

onMounted(loadData);
</script>
