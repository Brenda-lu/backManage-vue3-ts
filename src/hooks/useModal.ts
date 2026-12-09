import { ref } from 'vue'
import pageModal from '@/components/page-modal/page-modal.vue'

type callBackInter = (data?: any) => void

export default function useModal(createCallBack?: callBackInter, editCallBack?: callBackInter) {
  // 处理modal组件数据
  const modalRef = ref<InstanceType<typeof pageModal>>()
  function handleCreateClick() {
    modalRef.value?.setModalVisible()
    if (createCallBack) createCallBack()
  }
  function handleEditClick(row: any) {
    modalRef.value?.setModalVisible(false, row)
    if (editCallBack) editCallBack(row)
  }

  return {
    modalRef,
    handleCreateClick,
    handleEditClick
  }
}
