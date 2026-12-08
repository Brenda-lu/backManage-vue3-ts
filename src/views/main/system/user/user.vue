<template>
  <div class="user">
    <page-search
      :search-config="searchConfig"
      @query-click="handleQueryClick"
      @reset-click="handleResetClick"
    />
    <user-content
      ref="contentRef"
      @create-click="handleCreateClick"
      @edit-click="handleEditClick"
    />
    <user-modal ref="modalRef" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import pageSearch from '@/components/page-search/page-search.vue'
import userContent from './subs/user-content.vue'
import userModal from './subs/user-modal.vue'
import searchConfig from './config/search.config.ts'

const contentRef = ref<InstanceType<typeof userContent>>()
const modalRef = ref<InstanceType<typeof userModal>>()
function handleCreateClick() {}
function handleEditClick(row: any) {}

function handleQueryClick(searchForm: any) {
  contentRef.value?.fetchListData(searchForm)
}
function handleResetClick() {
  contentRef.value?.fetchListData()
}
</script>

<style lang="less" scoped>
.user {
  border-radius: 8px;
  overflow: hidden;
}
</style>
