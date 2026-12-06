import type { RouteRecordRaw } from "vue-router";

const userRoute: RouteRecordRaw = {
  path: "/main/system/user",
  name: "user",
  component: () => import("@/views/main/system/user/user.vue"),
};

export default userRoute;
