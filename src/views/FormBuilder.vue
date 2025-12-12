<template>
  <div class="h-screen flex flex-col">
    <div class="flex items-center justify-between p-4 border-b bg-white">
      <div class="flex items-center gap-3">
        <Button label="New Form" icon="pi pi-plus" @click="createNewForm" />
        <Select :options="tplOptions" optionLabel="label" optionValue="value" 
          v-model="selectedTplIndex" @change="onTemplateChange" 
        />
        <Button label="Save Form" icon="pi pi-save" class="p-button-success"
          @click="saveForm" 
        />
      </div>

      <div class="flex items-center gap-3">
        <div class="flex items-center gap-2">
          <label class="font-medium text-gray-600">Form name</label>
          <InputText v-model="tplName" @blur="rename" class="px-3 py-1" />
          <Button icon="pi pi-trash" class="p-button-danger" @click="deleteForm" />
        </div>

        <Button label="Preview form" icon="pi pi-eye" class="p-button-success" @click="goPreview" />
      </div>
    </div>

    <StepsBar />
    <div class="flex flex-1">
      <ElementsList />
      <FormEditor />
      <ElementSidebarEditor />
    </div>
  </div>
</template>

<script setup lang="ts">
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import type { SelectChangeEvent } from "primevue/select";

import StepsBar from "../components/StepsBar.vue";
import ElementsList from "../components/ElementsList.vue";
import FormEditor from "../components/FormEditor.vue";
import ElementSidebarEditor from "../components/ElementSidebarEditor.vue";
import { useFormBuilderStore } from "../stores/formBuilder";
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import type { Step } from "../types/formTypes";

const formBuilderStore = useFormBuilderStore();
const router = useRouter();

const tplOptions = computed(() => formBuilderStore.templates.map((t, idx) => ({ label: t.name, value: idx })));
const selectedTplIndex = ref<number | null>(formBuilderStore.currentTemplateIndex);
const tplName = ref<string>(formBuilderStore.templates[formBuilderStore.currentTemplateIndex]?.name ?? "Untitled Form");

watch(() => formBuilderStore.currentTemplateIndex, (idx) => {
  selectedTplIndex.value = idx;
  tplName.value = formBuilderStore.templates[idx]?.name ?? "";
});

// handlers
function createNewForm() {
  // reset working steps and create a new template record
  let data: Step = { id: crypto.randomUUID(), title: "Introduction", elements: [], options: [] };
  formBuilderStore.steps.splice(0, formBuilderStore.steps.length, data);
  const idx = formBuilderStore.createNewTemplate("Untitled Form");
  selectedTplIndex.value = idx;
  tplName.value = formBuilderStore.templates[idx]?.name ?? "Untitled Form";
}

function saveForm() {
  formBuilderStore.saveCurrentAsTemplate();
  alert("Form saved.");
}

function onTemplateChange(event: SelectChangeEvent) {
  if (typeof event.value === "number") {
    formBuilderStore.loadTemplateAt(event.value);
    tplName.value = formBuilderStore.templates[event.value]?.name ?? "";
  }
}

function rename() {
  if (tplName.value.trim().length === 0) {
    tplName.value = formBuilderStore.templates[formBuilderStore.currentTemplateIndex]?.name ?? "Untitled Form";
    return;
  }
  formBuilderStore.renameCurrentTemplate(tplName.value.trim());
}

function deleteForm() {
  if (formBuilderStore.templates.length === 0) return;
  const confirmed = confirm("Are you sure you want to delete this form template?");
  const id = formBuilderStore.currentTemplateIndex;
  if (confirmed) {
    formBuilderStore.deleteTemplateAt(id);
    const idx = formBuilderStore.currentTemplateIndex;
    selectedTplIndex.value = idx;
    tplName.value = formBuilderStore.templates[idx]?.name ?? "Untitled Form";
  }
}

function goPreview() {
  router.push("/preview");
}
</script>
