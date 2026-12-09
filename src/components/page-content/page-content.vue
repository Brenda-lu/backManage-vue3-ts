<template>
  <div class="content" v-if="isQuery">
    <div class="header" v-if="contentConfig?.header">
      <h3 class="title">{{ contentConfig?.header?.title ?? '数据列表' }}</h3>
      <el-button type="primary" @click="handleNewUserClick" v-if="isCreate">
        {{ contentConfig?.header?.btnTitle ?? '新建数据' }}
      </el-button>
    </div>
    <div class="table">
      <el-table :data="pageList" border style="width: 100%" v-bind="contentConfig.childrenTree">
        <template v-for="item in contentConfig.propsList" :key="item.prop">
          <template v-if="item.type === 'timer'">
            <el-table-column align="center" v-bind="item">
              <template #default="scope">
                {{ formatUTC(scope.row[item.prop]) }}
              </template>
            </el-table-column>
          </template>
          <template v-else-if="item.type === 'handler'">
            <el-table-column align="center" v-bind="item">
              <template #default="scope">
                <el-button
                  size="small"
                  icon="Edit"
                  type="primary"
                  text
                  @click="handleEditBtnClick(scope.row)"
                  v-if="isEdit"
                >
                  编辑
                </el-button>
                <el-button
                  size="small"
                  icon="Delete"
                  type="danger"
                  text
                  @click="handleDeleteBtnClick(scope.row.id)"
                  v-if="isDelete"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </template>
          <template v-else-if="item.type === 'custom'">
            <el-table-column align="center" v-bind="item">
              <template #default="scope">
                <slot :name="item.slotName" v-bind="scope" :prop="item.prop" hName="why"></slot>
              </template>
            </el-table-column>
          </template>
          <template v-else>
            <el-table-column align="center" v-bind="item" />
          </template>
        </template>
      </el-table>
    </div>
    <div class="pagination" v-if="!contentConfig?.noPagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[5, 10, 20, 30]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref, watch, defineEmits } from 'vue'
import { formatUTC } from '@/utils/format'
import useSystemStore from '@/store/main/system/system'
import usePermission from '@/hooks/usePermission'

interface contentPropsInter {
  contentConfig: {
    pageName: string
    header?: {
      title?: string
      btnTitle?: string
    }
    propsList: any[]
    childrenTree?: any
    noPagination?: boolean
  }
}
const props = defineProps<contentPropsInter>()
const emit = defineEmits(['createClick', 'editClick'])
defineExpose({ fetchListData })

// 操作权限
const isCreate = ref(usePermission(`${props.contentConfig.pageName}:create`))
const isEdit = ref(usePermission(`${props.contentConfig.pageName}:update`))
const isDelete = ref(usePermission(`${props.contentConfig.pageName}:delete`))
const isQuery = ref(usePermission(`${props.contentConfig.pageName}:query`))

// 操作分页数据
const currentPage = ref(1)
const pageSize = ref(10)

// 获取数据列表数据
const systemStore = useSystemStore()
const { pageList, total } = storeToRefs(systemStore)
systemStore.$onAction(({ name, after }) => {
  after(() => {
    if (name === 'postCreateAction' || name === 'patchEditAction' || name === 'deleteDelAction') {
      currentPage.value = 1
    }
  })
})

fetchListData()
watch([currentPage, pageSize], ([newPage, newSize]) => {
  currentPage.value = newPage
  pageSize.value = newSize
  fetchListData()
})
function fetchListData(formData: any = {}) {
  let size = pageSize.value
  let offset = (currentPage.value - 1) * size
  systemStore.postListAction(props.contentConfig.pageName, { size, offset, ...formData })
}

// 新建数据
function handleNewUserClick() {
  emit('createClick')
}
// 编辑数据
function handleEditBtnClick(row: any) {
  emit('editClick', row)
}
// 删除数据
function handleDeleteBtnClick(id: number) {
  systemStore.deleteDelAction(props.contentConfig.pageName, id)
}
</script>

<style lang="less" scoped>
.content {
  margin-top: 20px;
  padding: 20px;
  background-color: #fff;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 10px;

  .title {
    font-size: 22px;
  }
}

.table {
  :deep(.el-table__cell) {
    padding: 12px 0;
  }

  .el-button {
    margin-left: 0;
    padding: 5px 8px;
  }
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}
</style>
