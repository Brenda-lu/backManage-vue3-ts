import type { RouteRecordRaw } from "vue-router";

const chatRoute: RouteRecordRaw = {
  path: "/main/story/chat",
  name: "chat",
  component: () => import("@/views/main/story/chat/chat.vue"),
};

export default chatRoute;
