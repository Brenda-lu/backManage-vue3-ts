import { defineStore } from 'pinia'
import router from '@/router'
import type { IAccount } from '@/types'
import {
  api_accountLogin,
  api_getUserInfoById,
  api_getUserMenusByRoleId
} from '@/service/login/login'
import { LOGIN_TOKEN } from '@/global/constants'
import { localCache } from '@/utils/cache'
import { mapMenusToRoutes, mapMenusToPermissions } from '@/utils/map-menu'
import useMainStore from '@/store/main/main'

interface ILoginState {
  token: string
  userInfo: any
  userMenus: any
  permissionIds: string[]
}

const useLoginStore = defineStore('login', {
  state: (): ILoginState => ({
    token: localCache.getCache(LOGIN_TOKEN) ?? '',
    userInfo: localCache.getCache('userInfo') ?? {},
    userMenus: localCache.getCache('userMenus') ?? [],
    permissionIds: []
  }),
  actions: {
    async loginAccountAction(account: IAccount) {
      // 1. 登录
      const res = await api_accountLogin(account)
      this.token = res.data.token
      localCache.setCache(LOGIN_TOKEN, this.token)

      // 2. 获取用户信息
      const userInfo = await api_getUserInfoById(res.data.id)
      this.userInfo = userInfo.data
      localCache.setCache('userInfo', this.userInfo)

      // 3. 获取用户菜单
      const menus = await api_getUserMenusByRoleId(this.userInfo.role.id)
      this.userMenus = menus.data
      localCache.setCache('userMenus', this.userMenus)

      // 4. 请求用户菜单
      const mainStore = useMainStore()
      mainStore.fetchEntireDataAction()

      // // 5. 获取用户权限
      const permissionIds = mapMenusToPermissions(this.userMenus)
      this.permissionIds = permissionIds

      // 6. 动态添加路由
      const apiMatchRoutes = mapMenusToRoutes(this.userMenus)
      apiMatchRoutes.forEach((_) => router.addRoute('main', _))

      // 7. 跳转到首页
      router.push('/main')
    },

    // 加载本地缓存 - 相当于自动登录
    async loadLocalCacheAction() {
      const token = localCache.getCache(LOGIN_TOKEN) ?? ''
      const userInfo = localCache.getCache('userInfo') ?? {}
      const userMenus = localCache.getCache('userMenus') ?? []

      if (token && userInfo && userMenus.length > 0) {
        // 1. 加载本地缓存
        this.token = token
        this.userInfo = userInfo
        this.userMenus = userMenus

        // 2. 请求用户菜单
        const mainStore = useMainStore()
        mainStore.fetchEntireDataAction() // 不可同步请求，否则会导致路由添加失败

        // 3. 获取用户权限
        const permissionIds = mapMenusToPermissions(userMenus)
        this.permissionIds = permissionIds

        // 4. 动态添加路由
        const apiMatchRoutes = mapMenusToRoutes(userMenus)
        apiMatchRoutes.forEach((_) => router.addRoute('main', _))
      }
    }
  }
})

export default useLoginStore
