<script setup lang="ts">
import { ref, watch, computed } from "vue";
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import Select from "primevue/select";
import MultiSelect from "primevue/multiselect";
import FileUpload from "primevue/fileupload";
import RadioButton from "primevue/radiobutton";
import Checkbox from "primevue/checkbox";
import Calendar from "primevue/calendar";

import type { FormElement, ChoiceElement } from "../types/formTypes";
import { ELEMENTS_META } from "../utils/elementFactory";

const props = defineProps<{
  el: FormElement;
  interactive?: boolean;
  view?: boolean;
  modelValue?: any;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: any): void;
}>();

const interactive = props.interactive ?? false;
const view = props.view ?? false;

const optionsList = computed(() =>
  (props.el as ChoiceElement).options?.map((o) => ({ label: o, value: o })) ?? []
);

const icon = computed(() => {
  const meta = ELEMENTS_META.find((m) => m.type === props.el.type);
  return meta ? meta.icon : "pi pi-question";
});

const localValue = ref<any>(
  props.modelValue !== undefined ? props.modelValue : defaultValueFor(props.el)
);

watch(
  () => props.modelValue,
  (v) => {
    localValue.value = v !== undefined ? v : defaultValueFor(props.el);
  }
);

watch(localValue, (val) => {
  emit("update:modelValue", val);
});

function radioId(i: number) {
  return `${props.el.id}-r-${i}`;
}

function onFileUpload(event: any) {
  const files = event?.files
    ? event.files.map((f: File) => ({ name: f.name, size: f.size }))
    : [];
  localValue.value = files;
}

function defaultValueFor(el: FormElement) {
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
</script>

<template>
  <div>
    <label
      v-if="props.el.type !== 'heading' && props.el.label"
      class="flex items-center mb-1 font-medium"
    >
      <div v-if="!view" class="w-7 h-7 rounded flex items-center bg-gray-200 justify-center mr-2">
        <i :class="icon"></i>
      </div>
      {{ props.el.label }}
    </label>

    <h2 v-if="props.el.type === 'heading'" class="text-xl font-semibold">
      {{ props.el.label }}
    </h2>

    <InputText
      v-else-if="['text_box','short_answer'].includes(props.el.type)"
      v-model="localValue"
      :placeholder="props.el.label"
      class="w-full"
      :disabled="!interactive"
    />

    <Textarea
      v-else-if="props.el.type === 'long_answer'"
      v-model="localValue"
      :placeholder="props.el.label"
      class="w-full"
      rows="4"
      :disabled="!interactive"
    />

    <FileUpload
      v-else-if="props.el.type === 'file_upload'"
      mode="basic"
      chooseLabel="Upload"
      :disabled="!interactive"
      @select="onFileUpload"
    />

    <Select
      v-else-if="props.el.type === 'select'"
      v-model="localValue"
      :options="optionsList"
      placeholder="Select"
      optionLabel="label"
      class="w-full"
      :disabled="!interactive"
    />

    <MultiSelect
      v-else-if="props.el.type === 'multi_select'"
      v-model="localValue"
      :options="optionsList"
      placeholder="Select"
      optionLabel="label"
      class="w-full"
      :disabled="!interactive"
    />

    <div v-else-if="props.el.type === 'radio'">
      <div
        v-for="(opt, i) in optionsList"
        :key="i"
        class="flex items-center gap-2 my-1"
      >
        <RadioButton
          :inputId="radioId(i)"
          :value="opt.value"
          v-model="localValue"
          :disabled="!interactive"
        />
        <label :for="radioId(i)">{{ opt.label }}</label>
      </div>
    </div>

    <div v-else-if="props.el.type === 'checkbox'" class="flex items-center gap-2">
      <Checkbox
        :inputId="`c-${props.el.id}`"
        v-model="localValue"
        :disabled="!interactive"
      />
      <label :for="`c-${props.el.id}`">{{ props.el.label }}</label>
    </div>

    <Calendar
      v-else-if="props.el.type === 'date_range'"
      v-model="localValue"
      selectionMode="range"
      showIcon
      :disabled="!interactive"
    />
  </div>
</template>
