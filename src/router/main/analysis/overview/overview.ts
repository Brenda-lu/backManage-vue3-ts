import type { RouteRecordRaw } from "vue-router";

const overviewRoute: RouteRecordRaw = {
  path: "/main/analysis/overview",
  name: "overview",
  component: () => import("@/views/main/analysis/overview/overview.vue"),
};

export default overviewRoute;
