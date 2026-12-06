import type { RouteRecordRaw } from "vue-router";

const dashboardRoute: RouteRecordRaw = {
  path: "/main/analysis/dashboard",
  name: "dashboard",
  component: () => import("@/views/main/analysis/dashboard/dashboard.vue"),
};

export default dashboardRoute;
