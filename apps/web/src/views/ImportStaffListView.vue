<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Імпорт штатки</h1>

    <div v-if="step === 'upload'" class="bg-white rounded-lg shadow p-6">
      <p class="mb-4">Завантажте файл .xlsx зі штатним розписом</p>
      <FileUpload mode="basic" accept=".xlsx,.xls" :maxFileSize="10000000"
        chooseLabel="Обрати файл" @select="onFileSelect" :auto="false" />
      <Button v-if="selectedFile" label="Завантажити та розпарсити" icon="pi pi-upload"
        class="mt-4" @click="parseFile" :loading="parsing" />
    </div>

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
          <Column field="lastName" header="Прізвище">
            <template #editor="{ data, field }">
              <InputText v-model="data[field]" class="w-full" />
            </template>
          </Column>
          <Column field="firstName" header="Ім'я">
            <template #editor="{ data, field }">
              <InputText v-model="data[field]" class="w-full" />
            </template>
          </Column>
          <Column field="middleName" header="По батькові">
            <template #editor="{ data, field }">
              <InputText v-model="data[field]" class="w-full" />
            </template>
          </Column>
          <Column field="rank" header="Звання" />
          <Column field="positionTitle" header="Посада" />
          <Column field="unit" header="Підрозділ" />
        </DataTable>
      </div>

      <div class="flex gap-2">
        <Button label="Назад" severity="secondary" @click="step = 'upload'" />
        <Button label="Підтвердити імпорт" icon="pi pi-check" @click="confirmImport" :loading="confirming" />
      </div>
    </div>

    <div v-if="step === 'result'" class="bg-white rounded-lg shadow p-6">
      <h2 class="text-lg font-semibold mb-4">Результат імпорту</h2>
      <div class="space-y-2">
        <div>Створено осіб: <strong>{{ result.staffCreated }}</strong></div>
        <div>Оновлено осіб: <strong>{{ result.staffUpdated }}</strong></div>
        <div>Створено посад: <strong>{{ result.positionsCreated }}</strong></div>
        <div>Прив'язано: <strong>{{ result.linked }}</strong></div>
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
import Select from 'primevue/select';
import FileUpload from 'primevue/fileupload';
import { importApi } from '@/api/import';

const step = ref<'upload' | 'preview' | 'result'>('upload');
const selectedFile = ref<File | null>(null);
const parsing = ref(false);
const confirming = ref(false);
const parsedHeaders = ref<string[]>([]);
const parsedRows = ref<any[]>([]);
const result = ref({ staffCreated: 0, staffUpdated: 0, positionsCreated: 0, linked: 0 });

const mappingFields = [
  { key: 'lastName', label: 'Прізвище' },
  { key: 'firstName', label: "Ім'я" },
  { key: 'middleName', label: 'По батькові' },
  { key: 'rank', label: 'Звання' },
  { key: 'positionTitle', label: 'Посада' },
  { key: 'unit', label: 'Підрозділ' },
  { key: 'staffListRef', label: 'Код штатки' },
];

const columnMapping = ref<Record<string, string | null>>({
  lastName: null, firstName: null, middleName: null,
  rank: null, positionTitle: null, unit: null, staffListRef: null,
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
    const { data } = await importApi.parseStaffList(selectedFile.value);
    parsedHeaders.value = data.headers;
    parsedRows.value = data.rows;
    for (const field of mappingFields) {
      const match = data.headers.find((h: string) =>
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
    const { data } = await importApi.confirmStaffList(mappedRows.value);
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
