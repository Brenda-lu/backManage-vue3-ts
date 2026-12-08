import { defineStore } from 'pinia'
import { api_getEntireRoles, api_getEntireDepartments, getEntireMenus } from '@/service/main/main'

interface IMainInter {
  entireRoles: any[]
  entireDepartments: any[]
  entireMenus: any[]
}

const useMainStore = defineStore('main', {
  state: (): IMainInter => ({
    entireRoles: [],
    entireDepartments: [],
    entireMenus: []
  }),
  actions: {
    async fetchEntireDataAction() {
      let roles = await api_getEntireRoles()
      let department = await api_getEntireDepartments()
      let menus = await getEntireMenus()

      this.entireRoles = roles.data.list
      this.entireDepartments = department.data.list
      this.entireMenus = menus.data.list
    }
  }
})

export default useMainStore
