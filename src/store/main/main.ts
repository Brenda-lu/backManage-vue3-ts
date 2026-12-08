import { defineStore } from 'pinia'
import { api_getEntireRoles, api_getEntireDepartments } from '@/service/main/main'

const useMainStore = defineStore('main', {
  state: () => ({
    entireRoles: [],
    entireDepartments: []
  }),
  actions: {
    async fetchEntireDataAction() {
      let roles = await api_getEntireRoles()
      let department = await api_getEntireDepartments()
      console.log('roles', roles)
      console.log('department', department)
      this.entireRoles = roles.data
      this.entireDepartments = department.data
    }
  }
})

export default useMainStore
