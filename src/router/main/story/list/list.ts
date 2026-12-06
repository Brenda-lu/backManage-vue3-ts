import type { RouteRecordRaw } from "vue-router";

const listRoute: RouteRecordRaw = {
  path: "/main/story/list",
  name: "list",
  component: () => import("@/views/main/story/list/list.vue"),
};

export default listRoute;
