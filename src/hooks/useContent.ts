import { ref } from 'vue'
import pageContent from '@/components/page-content/page-content.vue'

export default function useContent() {
  // 处理content组件数据
  const contentRef = ref<InstanceType<typeof pageContent>>()
  function handleQueryClick(searchForm: any) {
    contentRef.value?.fetchListData(searchForm)
  }
  function handleResetClick() {
    contentRef.value?.fetchListData()
  }

  return {
    contentRef,
    handleQueryClick,
    handleResetClick
  }
}
