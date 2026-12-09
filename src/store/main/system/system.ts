import { defineStore } from 'pinia'
import {
  postPageListData,
  createPageData,
  editPageData,
  delPageById
} from '@/service/main/system/system'

interface ISystemState {
  pageList: any[]
  total: number
}

const useSystemStore = defineStore('system', {
  state: (): ISystemState => ({
    pageList: [],
    total: 0
  }),
  actions: {
    async postListAction(pageName: string, queryData: any) {
      const result = await postPageListData(pageName, queryData)
      const { list, totalCount } = result.data
      this.pageList = list
      this.total = totalCount
    },

    async postCreateAction(pageName: string, queryData: any) {
      await createPageData(pageName, queryData)
      this.postListAction(pageName, { size: 10, offset: 0 })
    },

    async patchEditAction(pageName: string, id: number, queryData: any) {
      await editPageData(pageName, id, queryData)
      this.postListAction(pageName, { size: 10, offset: 0 })
    },

    async deleteDelAction(pageName: string, id: number) {
      await delPageById(pageName, id)
      this.postListAction(pageName, { size: 10, offset: 0 })
    }
  }
})

export default useSystemStore
