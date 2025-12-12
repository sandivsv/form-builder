export type ElementType =
  | "heading"
  | "text_box"
  | "short_answer"
  | "long_answer"
  | "file_upload"
  | "select"
  | "multi_select"
  | "radio"
  | "checkbox"
  | "date_range";

export interface FormElementBase {
  id: string;
  type: ElementType;
  label: string;
  description?: string;
  options?: string[];
}

export interface ChoiceElement extends FormElementBase {
  options: string[];
}

export type FormElement = FormElementBase | ChoiceElement;

export interface Step {
  id: string;
  title: string;
  elements: FormElement[];
  options: [];
}