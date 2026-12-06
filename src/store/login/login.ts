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
import { mapMenusToRoutes } from '@/utils/map-menu'

const useLoginStore = defineStore('login', {
  state: () => ({
    token: localCache.getCache(LOGIN_TOKEN) ?? '',
    userInfo: localCache.getCache('userInfo') ?? {},
    userMenus: localCache.getCache('userMenus') ?? []
  }),
  actions: {
    async loginAccountAction(account: IAccount) {
      const res = await api_accountLogin(account)
      this.token = res.data.token
      localCache.setCache(LOGIN_TOKEN, this.token)

      const userInfo = await api_getUserInfoById(res.data.id)
      this.userInfo = userInfo.data
      localCache.setCache('userInfo', this.userInfo)

      const menus = await api_getUserMenusByRoleId(this.userInfo.role.id)
      this.userMenus = menus.data
      localCache.setCache('userMenus', this.userMenus)

      const apiMatchRoutes = mapMenusToRoutes(this.userMenus)
      apiMatchRoutes.forEach((_) => router.addRoute('main', _))

      router.push('/main')
    },

    // 加载本地缓存 - 相当于自动登录
    loadLocalCacheAction() {
      const token = localCache.getCache(LOGIN_TOKEN) ?? ''
      const userInfo = localCache.getCache('userInfo') ?? {}
      const userMenus = localCache.getCache('userMenus') ?? []

      if (token && userInfo && userMenus.length > 0) {
        this.token = token
        this.userInfo = userInfo
        this.userMenus = userMenus

        const apiMatchRoutes = mapMenusToRoutes(userMenus)
        apiMatchRoutes.forEach((_) => router.addRoute('main', _))
      }
    }
  }
})

export default useLoginStore
