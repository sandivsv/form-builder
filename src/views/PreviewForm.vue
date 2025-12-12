<template>
  <div class="min-h-screen bg-gray-50 py-5">
    <div class="p-6 max-w-2xl mx-auto bg-white rounded-xl border border-gray-200">

      <div class="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
        <router-link to="/" class="flex items-center font-medium px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
          <i class="pi pi-arrow-left mr-2"></i> Back to Home
        </router-link>

        <div class="flex items-center gap-4 w-1/2">
          <label class="text-gray-600 font-medium whitespace-nowrap">Select Template:</label>
          <Select
            :options="tplOptions"
            optionLabel="label"
            optionValue="value"
            v-model="selectedTplIndex"
            @change="onTemplateChange"
            class="w-full shadow-sm"
          />
        </div>
      </div>

      <div v-if="previewSteps.length === 0" class="text-center py-10 text-gray-400 italic">
        <p class="mb-2 text-lg">Empty Form Preview</p>
        <p>No steps to display in the current template.</p>
      </div>

      <div v-else class="space-y-8">
        <div v-for="(step, si) in previewSteps" :key="step.id" class="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
          <header class="mb-5 pb-3 border-b border-indigo-100">
            <h3 class="text-xl font-medium text-gray-800">{{ step.title }}</h3>
          </header>

          <div class="space-y-5">
            <div
              v-for="el in step.elements"
              :key="el.id"
              class="p-5 border border-gray-100 rounded-md bg-gray-50 hover:shadow-md transition duration-200"
            >
              <ElementRenderer
                :el="el"
                :interactive="true"
                :view="true"
                :modelValue="formData[el.id]"
                @update:modelValue="(val) => updateFormData(el.id, val)"
              />
            </div>
          </div>
        </div>
      </div>

      <footer class="mt-8 pt-4 border-t border-gray-100 flex items-center justify-end">
        <div class="flex items-center gap-3">
          <Button label="Submit Form (Preview)" icon="pi pi-save" class="p-button-success" @click="submitPreview" />
        </div>
      </footer>

      <!-- <div class="mt-6">
        <div class="flex items-center justify-between mb-2">
          <h4 class="text-sm font-semibold text-gray-700">Form data (JSON)</h4>
          <button class="text-xs text-gray-500" @click="copyToClipboard">Copy</button>
        </div>
        <pre class="max-h-60 overflow-auto p-3 bg-gray-900 text-white text-xs rounded">
          {{ prettyJSON }}
        </pre>
      </div> -->
    </div>
  </div>
</template>

<script setup lang="ts">
import Select from "primevue/select";
import Button from "primevue/button";
import ElementRenderer from "../components/ElementRenderer.vue";
import type { SelectChangeEvent } from "primevue/select";

import { useFormBuilderStore } from "../stores/formBuilder";
import { computed, ref, watch } from "vue";

const store = useFormBuilderStore();

const tplOptions = computed(() =>
  store.templates.map((t, idx) => ({ label: t.name, value: idx }))
);

const selectedTplIndex = ref<number>(store.currentTemplateIndex);

const previewSteps = computed(() => {
  const tpl = store.templates[selectedTplIndex.value];
  return tpl ? tpl.steps : [];
});

const formData = ref<Record<string, any>>({});

// storage key for current template
const storageKey = computed(() => {
  const tpl = store.templates[selectedTplIndex.value];
  return tpl ? `formData_${tpl.id}` : "formData_unknown";
});

function loadFormData() {
  const raw = localStorage.getItem(storageKey.value);
  if (raw) {
    try {
      formData.value = JSON.parse(raw);
      return;
    } catch {
      
    }
  }

  // otherwise initialize
  initFormData();
}

function initFormData() {
  const data: Record<string, any> = {};

  for (const step of previewSteps.value) {
    for (const el of step.elements) {
      data[el.id] = formData.value[el.id] ?? defaultValueFor(el);
    }
  }

  formData.value = data;
}

function defaultValueFor(el: any) {
  switch (el.type) {
    case "checkbox":
      return false;
    case "multi_select":
      return [];
    case "radio":
    case "select":
      return null;
    case "date_range":
      return null;
    default:
      return "";
  }
}

function saveFormData() {
  localStorage.setItem(storageKey.value, JSON.stringify(formData.value));
}

// formData changes, save to localStorage
watch(formData, () => {
    saveFormData();
  },
  { deep: true }
);

// Reload form data whenever template changes
watch(() => selectedTplIndex.value, () => {
    loadFormData();
  }
);

// Reload formData when steps change
watch(previewSteps, () => {
    initFormData();
  },
  { deep: true }
);


loadFormData();

function onTemplateChange(event: SelectChangeEvent) {
  if (typeof event.value === "number") {
    selectedTplIndex.value = event.value;
  }
}

function updateFormData(id: string, value: any) {
  formData.value = { ...formData.value, [id]: value };
}

const prettyJSON = computed(() => {
  return JSON.stringify(formData.value, null, 2)
});

async function copyToClipboard() {
  await navigator.clipboard.writeText(prettyJSON.value);
  alert("Copied to clipboard");
}

function submitPreview() {
  console.log("Submitted formData:", formData.value);
}
</script>

