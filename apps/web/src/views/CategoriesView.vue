<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Категорії</h1>
      <Button label="Додати категорію" icon="pi pi-plus" @click="openCreate(null)" />
    </div>

    <TreeTable :value="treeData" :loading="loading">
      <Column field="name" header="Назва" expander />
      <Column field="description" header="Опис" />
      <Column field="sortOrder" header="Порядок" style="width: 100px" />
      <Column header="Дії" style="width: 150px">
        <template #body="{ node }">
          <div class="flex gap-2">
            <Button icon="pi pi-plus" severity="success" text rounded size="small"
              @click="openCreate(node.data.id)" title="Додати підкатегорію" />
            <Button icon="pi pi-pencil" severity="warning" text rounded size="small"
              @click="openEdit(node.data)" />
            <Button icon="pi pi-trash" severity="danger" text rounded size="small"
              @click="removeCategory(node.data.id)" />
          </div>
        </template>
      </Column>
    </TreeTable>

    <Dialog v-model:visible="showDialog" :header="editingId ? 'Редагувати' : 'Нова категорія'" modal class="w-full max-w-md">
      <div class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Назва *</label>
          <InputText v-model="form.name" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Опис</label>
          <InputText v-model="form.description" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Порядок сортування</label>
          <InputNumber v-model="form.sortOrder" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Скасувати" severity="secondary" text @click="showDialog = false" />
        <Button :label="editingId ? 'Зберегти' : 'Створити'" @click="saveCategory" :loading="saving" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import TreeTable from 'primevue/treetable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Dialog from 'primevue/dialog';
import { categoriesApi } from '@/api/categories';

const treeData = ref<any[]>([]);
const loading = ref(false);
const showDialog = ref(false);
const editingId = ref<string | null>(null);
const parentIdForCreate = ref<string | null>(null);
const saving = ref(false);
const form = ref({ name: '', description: '', sortOrder: 0 });

function toTreeNodes(items: any[]): any[] {
  return items.map((item) => ({
    key: item.id,
    data: item,
    children: item.children?.length ? toTreeNodes(item.children) : [],
  }));
}

async function loadData() {
  loading.value = true;
  try {
    const { data } = await categoriesApi.getTree();
    treeData.value = toTreeNodes(data);
  } finally {
    loading.value = false;
  }
}

function openCreate(parentId: string | null) {
  editingId.value = null;
  parentIdForCreate.value = parentId;
  form.value = { name: '', description: '', sortOrder: 0 };
  showDialog.value = true;
}

function openEdit(cat: any) {
  editingId.value = cat.id;
  parentIdForCreate.value = cat.parentId;
  form.value = { name: cat.name, description: cat.description, sortOrder: cat.sortOrder };
  showDialog.value = true;
}

async function saveCategory() {
  saving.value = true;
  try {
    if (editingId.value) {
      await categoriesApi.update(editingId.value, form.value);
    } else {
      await categoriesApi.create({ ...form.value, parentId: parentIdForCreate.value });
    }
    showDialog.value = false;
    await loadData();
  } finally {
    saving.value = false;
  }
}

async function removeCategory(id: string) {
  if (!confirm('Видалити категорію?')) return;
  await categoriesApi.delete(id);
  await loadData();
}

onMounted(loadData);
</script>
