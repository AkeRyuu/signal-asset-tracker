<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Імпорт роздатки</h1>

    <!-- Step 1: Upload -->
    <div v-if="step === 'upload'" class="bg-white rounded-lg shadow p-6">
      <p class="mb-4">Завантажте файл .xlsx з розподільчою відомістю</p>
      <FileUpload mode="basic" accept=".xlsx,.xls" :maxFileSize="10000000"
        chooseLabel="Обрати файл" @select="onFileSelect" :auto="false" />
      <Button v-if="selectedFile" label="Завантажити та розпарсити" icon="pi pi-upload"
        class="mt-4" @click="parseFile" :loading="parsing" />
    </div>

    <!-- Step 2: Preview & Column Mapping -->
    <div v-if="step === 'preview'" class="space-y-4">
      <div class="bg-white rounded-lg shadow p-4">
        <h2 class="text-lg font-semibold mb-2">Маппінг колонок</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div v-for="field in mappingFields" :key="field.key">
            <label class="block text-sm font-medium mb-1">{{ field.label }}</label>
            <Select v-model="columnMapping[field.key]" :options="headerOptions" optionLabel="label" optionValue="value"
              placeholder="Оберіть колонку" showClear class="w-full" />
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-4">
        <h2 class="text-lg font-semibold mb-2">Превью ({{ parsedRows.length }} рядків)</h2>
        <DataTable :value="mappedRows" :paginator="true" :rows="10" editMode="cell"
          @cell-edit-complete="onCellEdit" stripedRows class="text-sm">
          <Column field="name" header="Найменування">
            <template #editor="{ data, field }">
              <InputText v-model="data[field]" class="w-full" />
            </template>
          </Column>
          <Column field="serialNumber" header="Серійний №">
            <template #editor="{ data, field }">
              <InputText v-model="data[field]" class="w-full" />
            </template>
          </Column>
          <Column field="quantity" header="Кількість" style="width: 100px">
            <template #editor="{ data, field }">
              <InputNumber v-model="data[field]" class="w-full" />
            </template>
          </Column>
          <Column field="unitOfMeasure" header="Од. вим." style="width: 80px" />
          <Column field="notes" header="Примітки" />
        </DataTable>
      </div>

      <div class="flex gap-2">
        <Button label="Назад" severity="secondary" @click="step = 'upload'" />
        <Button label="Підтвердити імпорт" icon="pi pi-check" @click="confirmImport" :loading="confirming" />
      </div>
    </div>

    <!-- Step 3: Result -->
    <div v-if="step === 'result'" class="bg-white rounded-lg shadow p-6">
      <h2 class="text-lg font-semibold mb-4">Результат імпорту</h2>
      <div class="space-y-2">
        <div>Створено записів: <strong>{{ result.created }}</strong></div>
        <div>Призначено: <strong>{{ result.assigned }}</strong></div>
      </div>
      <Button label="Імпортувати ще" class="mt-4" @click="reset" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select';
import FileUpload from 'primevue/fileupload';
import { importApi } from '@/api/import';

const step = ref<'upload' | 'preview' | 'result'>('upload');
const selectedFile = ref<File | null>(null);
const parsing = ref(false);
const confirming = ref(false);
const parsedHeaders = ref<string[]>([]);
const parsedRows = ref<any[]>([]);
const result = ref({ created: 0, assigned: 0 });

const mappingFields = [
  { key: 'name', label: 'Найменування' },
  { key: 'serialNumber', label: 'Серійний номер' },
  { key: 'inventoryNumber', label: 'Інвентарний номер' },
  { key: 'quantity', label: 'Кількість' },
  { key: 'unitOfMeasure', label: 'Одиниця виміру' },
  { key: 'notes', label: 'Примітки' },
];

const columnMapping = ref<Record<string, string | null>>({
  name: null, serialNumber: null, inventoryNumber: null,
  quantity: null, unitOfMeasure: null, notes: null,
});

const headerOptions = computed(() =>
  parsedHeaders.value.map(h => ({ label: h, value: h }))
);

const mappedRows = computed(() =>
  parsedRows.value.map(row => {
    const mapped: any = {};
    for (const field of mappingFields) {
      const col = columnMapping.value[field.key];
      mapped[field.key] = col ? row[col] : '';
    }
    return mapped;
  })
);

function onFileSelect(event: any) {
  selectedFile.value = event.files?.[0] || null;
}

async function parseFile() {
  if (!selectedFile.value) return;
  parsing.value = true;
  try {
    const { data } = await importApi.parseDistribution(selectedFile.value);
    parsedHeaders.value = data.headers;
    parsedRows.value = data.rows;
    // Auto-map matching headers
    for (const field of mappingFields) {
      const match = data.headers.find((h: string) =>
        h.toLowerCase().includes(field.key.toLowerCase()) ||
        h.toLowerCase().includes(field.label.toLowerCase())
      );
      if (match) columnMapping.value[field.key] = match;
    }
    step.value = 'preview';
  } finally {
    parsing.value = false;
  }
}

function onCellEdit(event: any) {
  const { data, newValue, field } = event;
  data[field] = newValue;
}

async function confirmImport() {
  confirming.value = true;
  try {
    const { data } = await importApi.confirmDistribution(mappedRows.value);
    result.value = data;
    step.value = 'result';
  } finally {
    confirming.value = false;
  }
}

function reset() {
  step.value = 'upload';
  selectedFile.value = null;
  parsedHeaders.value = [];
  parsedRows.value = [];
}
</script>
