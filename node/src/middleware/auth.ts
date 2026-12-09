import type { Context, Next } from 'koa'
import { error } from '../utils/result'
import { verifyToken, type ITokenPayload } from '../utils/jwt'

export interface IAuthContext extends Context {
  user: ITokenPayload
}

// JWT 鉴权中间件: 校验请求头中的 Authorization: Bearer <token>
export async function authMiddleware(ctx: Context, next: Next) {
  const authorization = ctx.headers.authorization ?? ''
  const token = authorization.replace(/^Bearer\s+/i, '')

  if (!token) {
    ctx.status = 401
    ctx.body = error('未登录或 token 缺失', 401)
    return
  }

  try {
    const payload = verifyToken(token)
    ;(ctx as IAuthContext).user = payload
    await next()
  } catch {
    ctx.status = 401
    ctx.body = error('token 无效或已过期', 401)
  }
}
