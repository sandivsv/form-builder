<template>
  <Dialog
    v-model:visible="editorVisible"
    header="Edit element"
    :modal="true"
    :closable="true"
    :style="{ width: '540px' }"
  >
    <div v-if="localEdit" class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Label</label>
        <InputText v-model="localEdit.label" class="w-full" />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Description (optional)</label>
        <Textarea v-model="localEdit.description" class="w-full" rows="3" />
      </div>

      <div v-if="hasOptions" class="mt-2">
        <label class="block text-sm font-medium mb-1">Options</label>
        <div class="space-y-2">
          <div v-if="localEdit.options && localEdit.options.length" v-for="(o, i) in localEdit.options" :key="i" class="flex gap-2">
            <InputText v-model="localEdit.options[i]" class="flex-1" />
            <Button icon="pi pi-trash" severity="danger" @click="removeOption(i)" />
          </div>
        </div>
        <Button label="Add option" icon="pi pi-plus" class="mt-2" @click="addOption" />
      </div>

      <div class="flex items-center justify-end gap-3 mt-4">
        <Button label="Cancel" @click="close" />
        <Button label="Save" icon="pi pi-save" class="p-button-primary" @click="save" />
      </div>
    </div>
  </Dialog>
</template>

<script lang="ts" setup>
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import Button from "primevue/button";
import type { FormElement, ChoiceElement } from "../types/formTypes";
import { computed, ref } from "vue";
import { useFormBuilderStore } from "../stores/formBuilder";

const formBuilderStore = useFormBuilderStore();

const editorVisible = ref<boolean>(false);

const localEdit = ref<FormElement | null>(null);

function openForElement(el: FormElement) {
  const copy = JSON.parse(JSON.stringify(el)) as FormElement;
  localEdit.value = copy;
  editorVisible.value = true;
}

function close() {
  editorVisible.value = false;
  localEdit.value = null;
}

const hasOptions = computed(() => {
  return !!localEdit.value && ["select", "radio", "multi_select"].includes(localEdit.value.type);
});

function addOption() {
  if (!localEdit.value) return;
  if (!("options" in localEdit.value)) (localEdit.value as ChoiceElement).options = [];
  (localEdit.value as ChoiceElement).options.push("New option");
}
function removeOption(i: number) {
  if (!localEdit.value) return;
  const opts = (localEdit.value as ChoiceElement).options;
  if (!opts) return;
  opts.splice(i, 1);
}

function save() {
  if (!localEdit.value) return;
  formBuilderStore.updateElement(JSON.parse(JSON.stringify(localEdit.value)));
  formBuilderStore.selectElement(localEdit.value.id);
  editorVisible.value = false;
  localEdit.value = null;
}

;(window as any).__formEditorOpenElementModal = (el: FormElement) => {
  openForElement(el);
};
</script>
