import { defineStore } from 'pinia'
import { api_getEntireRoles, api_getEntireDepartments } from '@/service/main/main'

interface IMainInter {
  entireRoles: any[]
  entireDepartments: any[]
}

const useMainStore = defineStore('main', {
  state: () => ({
    entireRoles: [],
    entireDepartments: []
  }),
  actions: {
    async fetchEntireDataAction() {
      let roles = await api_getEntireRoles()
      let department = await api_getEntireDepartments()
      this.entireRoles = roles.data.list
      this.entireDepartments = department.data.list
    }
  }
})

export default useMainStore
