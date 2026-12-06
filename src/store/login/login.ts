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

const useLoginStore = defineStore('login', {
  state: () => ({
    token: localCache.getCache(LOGIN_TOKEN) ?? '',
    userInfo: localCache.getCache('userInfos') ?? {},
    userMenus: localCache.getCache('userMenus') ?? []
  }),
  actions: {
    async loginAccountAction(account: IAccount) {
      const res = await api_accountLogin(account)
      this.token = res.data.token
      localCache.setCache(LOGIN_TOKEN, this.token)

      const userInfo = await api_getUserInfoById(res.data.id)
      this.userInfo = userInfo.data
      localCache.setCache('userInfos', this.userInfo)

      const menus = await api_getUserMenusByRoleId(this.userInfo.role.id)
      this.userMenus = menus.data
      localCache.setCache('userMenus', this.userMenus)

      router.push('/main')
    }
  }
})

export default useLoginStore
