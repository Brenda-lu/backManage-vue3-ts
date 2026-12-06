import type { RouteRecordRaw } from "vue-router";

const roleRoute: RouteRecordRaw = {
  path: "/main/system/role",
  name: "role",
  component: () => import("@/views/main/system/role/role.vue"),
};

export default roleRoute;
