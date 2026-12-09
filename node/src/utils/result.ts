// 统一成功响应结构: 前端 axios 拦截器返回 res.data, 故业务数据放在 data 字段中
export function success(data: any = null) {
  return { code: 0, data }
}

// 统一失败响应结构
export function error(message = '请求失败', code = -1) {
  return { code, message }
}
