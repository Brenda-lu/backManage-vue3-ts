import { myRequest } from '../..'

// 分页获取列表数据
export const postPageListData = (pageName: string, queryData: any) =>
  myRequest.post({ url: `/${pageName}/list`, data: queryData })

// 创建数据
export const createPageData = (pageName: string, queryData: any) =>
  myRequest.post({ url: `/${pageName}`, data: queryData })

// 更新数据
export const editPageData = (pageName: string, id: number, queryData: any) =>
  myRequest.patch({ url: `/${pageName}/${id}`, data: queryData })

// 删除数据
export const delPageById = (pageName: string, id: number) =>
  myRequest.delete({ url: `/${pageName}/${id}` })
