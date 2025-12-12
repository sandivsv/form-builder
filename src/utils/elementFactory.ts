import type { ElementType, FormElement } from "../types/formTypes";

export const ELEMENTS_META = [
  { icon: "pi pi-bookmark",     type: "heading",      label: "Heading" },
  { icon: "pi pi-align-left",   type: "text_box",     label: "Text box" },
  { icon: "pi pi-pencil",       type: "short_answer", label: "Short answer" },
  { icon: "pi pi-align-left",   type: "long_answer",  label: "Long answer" },
  { icon: "pi pi-upload",       type: "file_upload",  label: "File upload" },
  { icon: "pi pi-list",         type: "select",       label: "Select" },
  { icon: "pi pi-list-check",   type: "multi_select", label: "Multi select" },
  { icon: "pi pi-circle",       type: "radio",        label: "Radio button" },
  { icon: "pi pi-check-square", type: "checkbox",     label: "Checkbox" },
  { icon: "pi pi-calendar",     type: "date_range",   label: "Date range" }
] as const;

export function createElement(type: ElementType): FormElement {
  const base = {
    id: crypto.randomUUID(),
    type,
    label: ELEMENTS_META.find(e => e.type === type)?.label ?? type,
    description: ""
  };

  if (["select", "multi_select", "radio"].includes(type)) {
    return { ...base, options: ["Option 1", "Option 2"] };
  }

  return base;
}
