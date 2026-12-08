import { ref } from 'vue'
import pageModal from '@/components/page-modal/page-modal.vue'

export default function useModal() {
  // 处理modal组件数据
  const modalRef = ref<InstanceType<typeof pageModal>>()
  function handleCreateClick() {
    modalRef.value?.setModalVisible()
  }
  function handleEditClick(row: any) {
    modalRef.value?.setModalVisible(false, row)
  }

  return {
    modalRef,
    handleCreateClick,
    handleEditClick
  }
}
