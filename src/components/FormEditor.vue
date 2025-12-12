<template>
  <div class="flex-1 p-6 bg-gray-50">
    <h2 class="text-lg font-semibold mb-4">{{ step?.title }}</h2>

    <div class="min-h-[300px] bg-white p-4 border border-gray-200 rounded">
      <p class="text-gray-400 mb-2">Drag elements here or click on an element to edit / reorder</p>

      <!-- Drop-zone -->
      <div
        class="min-h-[200px] space-y-2" 
        :class="[(step?.elements?.length ?? 0) === 0 ? 'border-dashed border-2 border-gray-300 rounded flex items-center justify-center' : '', '']"
        @dragover.prevent
        @drop.prevent="onDropList($event, step?.elements.length ?? 0)"
      >
        <div
          v-for="(item, i) in step?.elements ?? []"
          :key="item.id"
          class="p-4 bg-white border border-gray-200 rounded cursor-move flex justify-between items-start gap-3"
          :class="{ 'ring-2 ring-green-600': selectedId === item.id }"
          draggable="true"
          @dragstart="onItemDragStart($event, i)"
          @dragover.prevent="onItemDragOver($event, i)"
          @drop.prevent="onItemDrop($event, i)"
          @click="select(item.id)"
        >
          <div class="flex-1">
            <ElementRenderer :el="item" :interactive="false" />
          </div>

          <div class="flex flex-col items-end gap-2">
            <div class="flex items-center gap-2">
              <Button icon="pi pi-pencil" class="p-button-text" @click.stop="openEditorFor(item)" />
              <Button icon="pi pi-trash" class="p-button-text" severity="danger" @click.stop="removeItem(i)" />
            </div>

            <div class="flex items-center gap-2">
              <Button icon="pi pi-arrow-up" class="p-button-text" @click.stop="moveUp(i)" />
              <Button icon="pi pi-arrow-down" class="p-button-text" @click.stop="moveDown(i)" />
            </div>
          </div>
        </div>

        <div
          v-if="(step?.elements?.length ?? 0) === 0"
          class="p-10 text-center text-gray-400"
        >
          Drop elements here
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from "vue";
import Button from "primevue/button";

import ElementRenderer from "./ElementRenderer.vue";
import { createElement } from "../utils/elementFactory";
import type { ElementType, FormElement, Step } from "../types/formTypes";
import { useFormBuilderStore } from "../stores/formBuilder";

const formBuilderStore = useFormBuilderStore();

const step = computed<Step | null>(() => formBuilderStore.activeStep ?? null);
const selectedId = computed(() => formBuilderStore.selectedElementId);

const hoverIndex = ref<number | null>(null);

// Drag starting from an existing item (reorder)
function onItemDragStart(ev: DragEvent, fromIndex: number): void {
  if (!ev.dataTransfer) return;
  ev.dataTransfer.effectAllowed = "move";
  ev.dataTransfer.setData("application/json", JSON.stringify({ fromIndex }));
}

function onItemDragOver(ev: DragEvent, overIndex: number): void {
  ev.preventDefault();
  hoverIndex.value = overIndex;
}

function onItemDrop(ev: DragEvent, dropIndex: number): void {
  ev.preventDefault();
  ev.stopPropagation();
  hoverIndex.value = null;
  handleDropPayload(ev, dropIndex);
}

function onDropList(ev: DragEvent, insertIndex: number): void {
  ev.preventDefault();
  hoverIndex.value = null;
  handleDropPayload(ev, insertIndex);
}


function handleDropPayload(ev: DragEvent, targetIndex: number): void {
  const dt = ev.dataTransfer;
  if (!dt) return;

  const raw = dt.getData("application/json");
  if (!raw) return;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return;
  }

  // If payload contains fromIndex then reorder within list
  if (typeof (parsed as any).fromIndex === "number") {
    const fromIndex = (parsed as any).fromIndex as number;
    
    if (fromIndex === targetIndex || fromIndex === targetIndex - 1) return;
    performReorder(fromIndex, targetIndex);
    return;
  }

  const type = (parsed as any).type as ElementType | undefined;
  if (typeof type === "string") {
    const newEl: FormElement = createElement(type);
    const s = step.value;
    if (!s) return;

    const idx = Math.max(0, Math.min(targetIndex, s.elements.length));
    s.elements.splice(idx, 0, newEl);

    formBuilderStore.selectElement(newEl.id);
    const openModal = (window as any).__formEditorOpenElementModal as ((el: FormElement) => void) | undefined;
    if (openModal) openModal(newEl);
    return;
  }
}

// Reorder logic
function performReorder(fromIndex: number, targetIndex: number): void {
  const s = step.value;
  if (!s) return;
  const len = s.elements.length;
  if (fromIndex < 0 || fromIndex >= len) return;
  // If dropping after the same element, no-op
  // When inserting before item at targetIndex, we need to adjust if fromIndex < targetIndex due to removal effect.
  const item: FormElement = s.elements[fromIndex] as FormElement;
  s.elements.splice(fromIndex, 1);
  // After removal, the target index has shifted down by 1 if fromIndex < targetIndex
  let insertAt = targetIndex;
  if (fromIndex < targetIndex) insertAt = targetIndex - 1;
  // clamp
  insertAt = Math.max(0, Math.min(insertAt, s.elements.length));
  s.elements.splice(insertAt, 0, item);
  // keep selected element focused on moved element
  formBuilderStore.selectElement(item.id);
}

function select(id: string) {
  formBuilderStore.selectElement(id);
}

function openEditorFor(item: FormElement) {
  const openModal = (window as any).__formEditorOpenElementModal as ((el: FormElement) => void) | undefined;
  if (openModal) openModal(item);
  else formBuilderStore.selectElement(item.id);
}

function removeItem(index: number) {
  const s = step.value;
  if (!s) return;
  const removed = s.elements.splice(index, 1);
  if (removed.length && formBuilderStore.selectedElementId === removed[0]?.id) {
    formBuilderStore.selectElement(null);
  }
}

function moveUp(index: number) {
  const s = step.value;
  if (!s || index <= 0) return;

  const prev = s.elements[index - 1];
  const curr = s.elements[index];
  if (!prev || !curr) return;

  // swap
  s.elements[index - 1] = curr;
  s.elements[index] = prev;

  // at index - 1
  formBuilderStore.selectElement(prev.id);
}

function moveDown(index: number) {
  const s = step.value;
  if (!s || index >= s.elements.length - 1) return;

  const next = s.elements[index + 1];
  const curr = s.elements[index];
  if (!next || !curr) return;

  // swap
  s.elements[index + 1] = curr;
  s.elements[index] = next;

  // at index + 1
  formBuilderStore.selectElement(next.id);
}
</script>

<style scoped>
[draggable="true"]:hover {
  transform: translateY(-1px);
}
</style>
