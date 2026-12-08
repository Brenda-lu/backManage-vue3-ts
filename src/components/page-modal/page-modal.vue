<template>
  <div class="modal">
    <el-dialog
      v-model="dialogVisible"
      :title="isNewRef ? modalConfig.header.newTitle : modalConfig.header.editTitle"
      width="30%"
      center
    >
      <div class="form">
        <el-form :model="formData" label-width="80px" size="large">
          <template v-for="item in modalConfig.formItems" :key="item.prop">
            <el-form-item
              v-if="isNewRef || !item.isHiddenInEdit"
              :label="item.label"
              :prop="item.prop"
            >
              <template v-if="item.type === 'input'">
                <el-input v-model="formData[item.prop]" :placeholder="item.placeholder" />
              </template>
              <template v-if="item.type === 'date-picker'">
                <el-date-picker
                  v-model="formData[item.prop]"
                  type="daterange"
                  range-separator="-"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                />
              </template>
              <template v-if="item.type === 'select'">
                <el-select
                  v-model="formData[item.prop]"
                  :placeholder="item.placeholder"
                  style="width: 100%"
                >
                  <template v-for="option in item.options" :key="option.value">
                    <el-option :label="option.label" :value="option.value" />
                  </template>
                </el-select>
              </template>
              <template v-if="item.type === 'custom'">
                <slot :name="item.slotName"></slot>
              </template>
            </el-form-item>
          </template>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmClick"> 确定 </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import useSystemStore from '@/store/main/system/system'

interface modalPropsInter {
  modalConfig: {
    pageName: string
    header: {
      newTitle: string
      editTitle: string
    }
    formItems: any[]
  }
  otherInfo?: any
}
const props = defineProps<modalPropsInter>()
defineExpose({ setModalVisible })

// 初始化表单数据
let initFormData: any = {}
for (const k of props.modalConfig.formItems) {
  initFormData[k.prop] = k.initValueData ?? ''
}
const formData = reactive(initFormData)
const dialogVisible = ref(false)
const isNewRef = ref(true)
const editData = ref()

// 新增/编辑数据弹窗 显示
function setModalVisible(isNew: boolean = true, itemData?: any) {
  dialogVisible.value = true
  isNewRef.value = isNew

  if (!isNew && itemData) {
    for (const k in itemData) {
      formData[k] = itemData[k]
    }
    editData.value = itemData
  } else {
    for (const k in formData) {
      const items = props.modalConfig.formItems.find((_) => _.prop === k)
      formData[k] = items?.initValueData ?? ''
    }
    editData.value = null
  }
}

// 确认提交
function handleConfirmClick() {
  dialogVisible.value = false
  const systemStore = useSystemStore()

  let dealData = formData
  if (props.otherInfo) {
    dealData = { ...dealData, ...props.otherInfo }
  }

  if (!isNewRef.value && editData.value) {
    systemStore.patchEditAction(props.modalConfig.pageName, editData.value.id, dealData)
  } else {
    systemStore.postCreateAction(props.modalConfig.pageName, dealData)
  }
}
</script>

<style lang="less" scoped>
.form {
  padding: 0 20px;
}
</style>
