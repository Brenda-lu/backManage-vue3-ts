import { myRequest } from '..'
import type { IAccount } from '@/types'

// 账号登录
export const api_accountLogin = (account: IAccount) =>
  myRequest.post({ url: '/login', data: account })

// 根据id获取用户信息
export const api_getUserInfoById = (id: number) => myRequest.get({ url: `/users/${id}` })

// 根据角色id获取菜单列表
export const api_getUserMenusByRoleId = (id: number) => myRequest.get({ url: `/role/${id}/menu` })
