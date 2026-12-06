import type { RouteRecordRaw } from "vue-router";

const categoryRoute: RouteRecordRaw = {
  path: "/main/product/category",
  name: "category",
  component: () => import("@/views/main/product/category/category.vue"),
};

export default categoryRoute;
