import type { RouteRecordRaw } from "vue-router";

const goodsRoute: RouteRecordRaw = {
  path: "/main/product/goods",
  name: "goods",
  component: () => import("@/views/main/product/goods/goods.vue"),
};

export default goodsRoute;
