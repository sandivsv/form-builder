import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import FormBuilder from "../views/FormBuilder.vue";
import PreviewForm from "../views/PreviewForm.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "form-builder",
    component: FormBuilder
  },
  {
    path: "/preview",
    name: "preview-form",
    component: PreviewForm
  },
  {
    path: '/:pathMatch(.*)*',
    name: "not-found",
    component: () => import("../views/Error.vue")
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
