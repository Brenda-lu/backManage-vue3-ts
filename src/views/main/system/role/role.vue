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
    />

    <page-modal ref="modalRef" :modal-config="modalConfig" :other-info="otherInfo">
      <template #menulist>
        <el-tree
          ref="treeRef"
          :data="entireMenus"
          show-checkbox
          node-key="id"
          :props="{ children: 'children', label: 'name' }"
          @check="treeCheckHandler"
        />
      </template>
    </page-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import type { ElTree } from 'element-plus'
import useMainStore from '@/store/main/main'
import { mapMenuListToIds } from '@/utils/map-menu.ts'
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
const { modalRef, handleCreateClick, handleEditClick } = useModal(createCallBack, editCallBack)
// 引入菜单数据
const { entireMenus } = useMainStore()

const otherInfo = ref<any>({})
function treeCheckHandler(data1: any, data2: any) {
  otherInfo.value = { menuList: [...data2.checkedKeys, ...data2.halfCheckedKeys] }
}

const treeRef = ref<InstanceType<typeof ElTree>>()
function createCallBack() {
  nextTick(() => {
    treeRef.value?.setCheckedKeys([])
  })
}
function editCallBack(row: any) {
  nextTick(() => {
    const menuIds = mapMenuListToIds(row.menuList)
    // menuList 初始化树组件
    treeRef.value?.setCheckedKeys(menuIds)
  })
}
</script>

<style lang="less" scoped>
.user {
  border-radius: 8px;
  overflow: hidden;
}
</style>
