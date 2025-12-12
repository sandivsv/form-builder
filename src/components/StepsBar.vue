<template>
  <div class="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100">
    <div class="flex gap-2 items-center overflow-x-auto">
      <template v-for="(s, i) in steps" :key="s.id">
        <div
          class="flex items-center gap-2 px-3 py-2 rounded-md transition
                cursor-pointer select-none"
          :class="{
            'bg-indigo-50 ring-2 ring-indigo-300': i === activeIndex,
            'hover:bg-gray-50': i !== activeIndex
          }"
        >
          <div v-if="editingIndex !== i" @click="select(i)" class="flex items-center gap-2">
            <span class="text-sm font-medium">{{ i + 1 }}.</span>
            <span class="text-sm">{{ s.title }}</span>
          </div>

          <div v-else class="flex items-center gap-2">
            <InputText v-model="editTitle" class="text-sm" @keyup.enter="confirmRename" />
            <Button icon="pi pi-check" class="p-button-text" @click="confirmRename" />
            <Button icon="pi pi-times" class="p-button-text" @click="cancelRename" />
          </div>

          <div class="flex items-center gap-1">
            <Button v-if="editingIndex !== i" icon="pi pi-pencil" class="p-button-text p-button-sm" @click.stop="startRename(i)" />
            <Button icon="pi pi-arrow-up" class="p-button-text p-button-sm" @click.stop="moveUp(i)" />
            <Button icon="pi pi-arrow-down" class="p-button-text p-button-sm" @click.stop="moveDown(i)" />
            <Button icon="pi pi-trash" class="p-button-text p-button-sm text-red-600" @click.stop="confirmDelete(i)" />
          </div>
        </div>
      </template>

      <div class="ml-2">
        <Button icon="pi pi-plus" label="Add step" class="p-button-sm" @click="addNewStep" />
      </div>
    </div>

    <ConfirmDialog />
    <Dialog v-model:visible="showDeleteConfirm" header="Delete step?" :modal="true" :closable="false">
      <p>Are you sure you want to delete the step "<strong>{{ steps[deleteIndex]?.title }}</strong>"?</p>
      <div class="flex justify-end gap-3 mt-4">
        <Button label="Cancel" icon="pi pi-times" class="p-button-text" @click="showDeleteConfirm = false" />
        <Button label="Delete" icon="pi pi-trash" class="p-button-danger" @click="doDelete" />
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import ConfirmDialog from "primevue/confirmdialog";
import { useFormBuilderStore } from "../stores/formBuilder";

const store = useFormBuilderStore();

const steps = computed(() => store.steps);
const activeIndex = computed(() => store.activeStepIndex);

const editingIndex = ref<number | null>(null);
const editTitle = ref<string>("");

const showDeleteConfirm = ref(false);
const deleteIndex = ref<number>(-1);

function select(i: number) {
  store.setActiveStep(i);
}

function addNewStep() {
  store.addStep("New step");
}

function startRename(i: number) {
  editingIndex.value = i;
  editTitle.value = steps.value[i]?.title ?? "";
}

function confirmRename() {
  if (editingIndex.value === null) return;
  store.renameStep(editingIndex.value, editTitle.value);
  editingIndex.value = null;
  editTitle.value = "";
}

function cancelRename() {
  editingIndex.value = null;
  editTitle.value = "";
}

function confirmDelete(i: number) {
  deleteIndex.value = i;
  showDeleteConfirm.value = true;
}

function doDelete() {
  const i = deleteIndex.value;
  showDeleteConfirm.value = false;
  store.deleteStep(i);
  // if deleted step was active, set active to closest valid index
  if (store.activeStepIndex >= store.steps.length) {
    store.setActiveStep(Math.max(0, store.steps.length - 1));
  }
}

function moveUp(i: number) {
  if (i <= 0) return;
  const arr = JSON.parse(JSON.stringify(steps.value));
  [arr[i-1], arr[i]] = [arr[i], arr[i-1]];
  store.reorderSteps(arr);
  store.setActiveStep(i-1);
}

function moveDown(i: number) {
  if (i >= steps.value.length - 1) return;
  const arr = JSON.parse(JSON.stringify(steps.value));
  [arr[i+1], arr[i]] = [arr[i], arr[i+1]];
  store.reorderSteps(arr);
  store.setActiveStep(i+1);
}
</script>
