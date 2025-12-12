import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import type { Step, FormElement } from "../types/formTypes";

export interface TemplateRecord {
  id: string;
  name: string;
  steps: Step[];
}

const STORAGE_KEY = "form_templates_v1";

function defaultTemplates(): TemplateRecord[] {
  const initial: Step[] = [
    { id: crypto.randomUUID(), title: "Introduction", elements: [], options: []}
  ];
  return [
    {
      id: crypto.randomUUID(),
      name: "Untitled Form",
      steps: initial
    }
  ];
}

export const useFormBuilderStore = defineStore("formBuilder", () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  const templates = ref<TemplateRecord[]>(raw ? JSON.parse(raw) : defaultTemplates());

  const steps = ref<Step[]>(JSON.parse(JSON.stringify(templates.value[0]?.steps ?? [])));
  const activeStepIndex = ref<number>(0);
  const selectedElementId = ref<string | null>(null);
  const currentTemplateIndex = ref<number>(0);

  const activeStep = computed<Step | null>(() => steps.value[activeStepIndex.value] ?? null);

  const selectedElement = computed<FormElement | null>(() => {
    const s = activeStep.value;
    if (!s) return null;
    return s.elements.find(e => e.id === selectedElementId.value) ?? null;
  });

  function addElement(el: FormElement) {
    const s = activeStep.value;
    if (!s) return;
    s.elements.push(el);
  }
  function updateElement(updated: FormElement) {
    const s = activeStep.value;
    if (!s) return;
    const idx = s.elements.findIndex(e => e.id === updated.id);
    if (idx !== -1) s.elements[idx] = updated;
    persistWorkingToTemplate();
  }
  function selectElement(id: string | null) {
    selectedElementId.value = id;
  }
  function addStep(title = "New step") {
    steps.value.push({ id: crypto.randomUUID(), title, elements: [], options: [] });
    activeStepIndex.value = steps.value.length - 1;
    persistWorkingToTemplate();
  }
  function setActiveStep(index: number) {
    if (index < 0 || index >= steps.value.length) return;
    activeStepIndex.value = index;
  }
  function reorderSteps(newSteps: Step[]) {
    steps.value = JSON.parse(JSON.stringify(newSteps));
    if (activeStepIndex.value >= steps.value.length) activeStepIndex.value = Math.max(0, steps.value.length - 1);
    persistWorkingToTemplate();
  }

  function createNewTemplate(name = "New Form") {
    const tpl: TemplateRecord = {
      id: crypto.randomUUID(),
      name,
      steps: JSON.parse(JSON.stringify(steps.value))
    };
    templates.value.push(tpl);
    currentTemplateIndex.value = templates.value.length - 1;

    steps.value = JSON.parse(JSON.stringify(tpl.steps));
    activeStepIndex.value = 0;
    persistAll();
    return currentTemplateIndex.value;
  }

  function saveCurrentAsTemplate(name?: string) {
    const idx = currentTemplateIndex.value;
    if (idx >= 0 && idx < templates.value.length) {
      const tpl = templates.value[idx] as TemplateRecord;

      tpl.steps = JSON.parse(JSON.stringify(steps.value));
      if (name) tpl.name = name;
    } else {
      createNewTemplate(name ?? "Saved Form");
    }
    persistAll();
  }

  function loadTemplateAt(index: number) {
    const tpl = templates.value[index];
    if (!tpl) return;
    steps.value = JSON.parse(JSON.stringify(tpl.steps));
    activeStepIndex.value = 0;
    currentTemplateIndex.value = index;
    selectedElementId.value = null;
  }


  function deleteTemplateAt(index: number) {
    if (index < 0 || index >= templates.value.length) return;
    
    templates.value.splice(index, 1);
    if (currentTemplateIndex.value >= templates.value.length) {
      currentTemplateIndex.value = Math.max(0, templates.value.length - 1);
    }

    if (templates.value.length === 0) {
      templates.value = defaultTemplates();
    }
    persistAll();
    window.location.reload();
  }

  function renameCurrentTemplate(name: string) {
    const idx = currentTemplateIndex.value;

    if (!name.trim()) return;
    if (idx < 0 || idx >= templates.value.length) return;

    const tpl = templates.value[idx] as TemplateRecord;
    tpl.name = name.trim();

    persistAll();
  }

  function deleteStep(index: number) {
    if (index < 0 || index >= steps.value.length) return;
    steps.value.splice(index, 1);

    if (steps.value.length === 0) {
      steps.value.push({ id: crypto.randomUUID(), title: "Introduction", elements: [], options: [] });
    }
    if (activeStepIndex.value >= steps.value.length) {
      activeStepIndex.value = Math.max(0, steps.value.length - 1);
    }

    persistWorkingToTemplate();
  }

  function renameStep(index: number, title: string) {
    if (index < 0 || index >= steps.value.length) return;
    const t = title.trim();
    if (!t) return;
    const s = steps.value[index] as Step;
    s.title = t;
    persistWorkingToTemplate();
  }

  // Persistence helpers
  function persistAll() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates.value));
  }

  function persistWorkingToTemplate() {
    const idx = currentTemplateIndex.value;
    if (idx >= 0 && idx < templates.value.length) {
      const tpl = templates.value[idx] as TemplateRecord;
      
      tpl.steps = JSON.parse(JSON.stringify(steps.value));
      persistAll();
    }
  }

  // Initialize
  if (templates.value.length > 0) {
    currentTemplateIndex.value = 0;
    steps.value = JSON.parse(JSON.stringify(templates.value[0]?.steps));
  } else {
    templates.value = defaultTemplates();
    persistAll();
  }

  // Watchers for reactive persistence (backup)
  watch(templates, () => persistAll(), { deep: true });
  watch(steps, () => persistWorkingToTemplate(), { deep: true });

  return {
    templates,
    currentTemplateIndex,
    steps,
    activeStepIndex,
    activeStep,
    selectedElementId,
    selectedElement,

    addElement,
    updateElement,
    selectElement,
    addStep,
    setActiveStep,
    reorderSteps,

    createNewTemplate,
    saveCurrentAsTemplate,
    loadTemplateAt,
    deleteTemplateAt,
    renameCurrentTemplate,

    deleteStep,
    renameStep,
  };
});
