<template>
  <div class="user">
    <page-search
      :search-config="searchConfig"
      @query-click="handleQueryClick"
      @reset-click="handleResetClick"
    />
    <page-content
      ref="contentRef"
      :content-config="contentConfig"
      @create-click="handleCreateClick"
      @edit-click="handleEditClick"
    >
      <template #enable="scope">
        <el-button size="small" :type="scope.row.enable ? 'primary' : 'danger'" plain>
          {{ scope.row.enable ? '启用' : '禁用' }}
        </el-button>
      </template>
    </page-content>

    <page-modal ref="modalRef" :modal-config="dealModalConfig" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import useMainStore from '@/store/main/main'
// 引入查询组件
import pageSearch from '@/components/page-search/page-search.vue'
import searchConfig from './config/search.config.ts'
// 引入数据列表组件
import pageContent from '@/components/page-content/page-content.vue'
import contentConfig from './config/content.config.ts'
// 引入弹窗组件
import pageModal from '@/components/page-modal/page-modal.vue'
import modalConfig from './config/modal.config.ts'
// 引入hooks
import useContent from '@/hooks/useContent'
import useModal from '@/hooks/useModal'

// 处理content组件数据
const { contentRef, handleQueryClick, handleResetClick } = useContent()
// 处理modal组件数据
const { modalRef, handleCreateClick, handleEditClick } = useModal()

// 处理弹窗组件数据
const dealModalConfig = computed(() => {
  const { entireRoles, entireDepartments } = useMainStore()
  modalConfig.formItems.forEach((item: any) => {
    if (item.prop === 'roleId') {
      item.options = entireRoles.map((k: any) => {
        return { label: k.name, value: k.id }
      })
    }
    if (item.prop === 'departmentId') {
      item.options = entireDepartments.map((k: any) => ({ label: k.name, value: k.id }))
    }
  })
  return modalConfig
})
</script>

<style lang="less" scoped>
.user {
  border-radius: 8px;
  overflow: hidden;
}
</style>
