<template>
  <div class="base-echart">
    <div class="echart" ref="echartRef"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watchEffect } from 'vue'
// 引入echarts类型定义
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
// 注册中国地图
import chinaJson from '../data/china.json'
echarts.registerMap('china', chinaJson as any)

interface Iprops {
  option: EChartsOption
}
const props = defineProps<Iprops>()

const echartRef = ref<HTMLElement>()
onMounted(() => {
  // 1. 初始化图表实例
  var echartInstance = echarts.init(echartRef.value, 'light', { renderer: 'canvas' })

  // 2. 监听props.option变化，更新图表配置
  watchEffect(() => {
    echartInstance.setOption(props.option)
  })

  // 3. 监听窗口变化，自适应图表大小
  window.addEventListener('resize', () => {
    echartInstance.resize()
  })
})
</script>

<style lang="less" scoped>
.base-echart {
  color: red;
}

.echart {
  height: 300px;
}
</style>
