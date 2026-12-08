import { myRequest } from '..'

export const api_getEntireRoles = () => myRequest.post({ url: '/role/list' })

export const api_getEntireDepartments = () => myRequest.post({ url: '/department/list' })

export const getEntireMenus = () => myRequest.post({ url: '/menu/list' })
