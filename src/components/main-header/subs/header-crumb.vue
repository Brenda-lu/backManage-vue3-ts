<template>
  <div class="curmb">
    <el-breadcrumb separator-icon="CaretRight">
      <template v-for="item in breadcrumbs" :key="item.name">
        <el-breadcrumb-item :to="item.path">
          {{ item.name }}
        </el-breadcrumb-item>
      </template>
    </el-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import useLoginStore from '@/store/login/login'
import { mapPathToBreadcrumbs } from '@/utils/map-menu'

// 根据路由地址定位当前面包屑路径
const route = useRoute()
const loginStore = useLoginStore()
const breadcrumbs = computed(() => mapPathToBreadcrumbs(route.path, loginStore.userMenus))
</script>

<style lang="less" scoped>
.curmb {
  color: red;
}
</style>
