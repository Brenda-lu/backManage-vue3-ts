import type { RouteRecordRaw } from "vue-router";

const menuRoute: RouteRecordRaw = {
  path: "/main/system/menu",
  name: "menu",
  component: () => import("@/views/main/system/menu/menu.vue"),
};

export default menuRoute;
