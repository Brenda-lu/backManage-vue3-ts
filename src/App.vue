<template>
  <div id="app">
    <el-config-provider :locale="zhCN">
      <router-view></router-view>
    </el-config-provider>
  </div>
</template>

<script setup lang="ts">
import zhCN from 'element-plus/es/locale/lang/zh-cn'
</script>

<style lang="less" scoped>
#app {
  width: 100vw;
  height: 100vh;
}
</style>
