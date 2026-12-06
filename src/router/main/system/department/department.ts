import type { RouteRecordRaw } from "vue-router";

const departmentRoute: RouteRecordRaw = {
  path: "/main/system/department",
  name: "department",
  component: () => import("@/views/main/system/department/department.vue"),
};

export default departmentRoute;
