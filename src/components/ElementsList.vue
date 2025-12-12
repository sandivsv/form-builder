<template>
  <aside class="w-64 p-4 border-r h-full bg-white">
    <h3 class="text-lg font-semibold mb-3">Elements</h3>

    <div>
      <div
        v-for="item in elements"
        :key="item.type"
        class="p-2 mb-2 border border-gray-700 rounded flex items-center gap-2 cursor-grab hover:bg-gray-200"
        draggable="true"
        @dragstart="onDragStart($event, item.type)"
      >
        <i :class="item.icon"></i> 
        {{ item.label }}
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ELEMENTS_META } from "../utils/elementFactory";
import type { ElementType } from "../types/formTypes";

const elements = ELEMENTS_META;

function onDragStart(ev: DragEvent, type: ElementType) {
  ev.dataTransfer?.setData("application/json", JSON.stringify({ type }));
}
</script>
