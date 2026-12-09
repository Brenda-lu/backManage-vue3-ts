import Router from '@koa/router'
import pool from '../database'
import { success, error } from '../utils/result'
import { signToken } from '../utils/jwt'
import { verifyPassword } from '../utils/password'

const loginRouter = new Router()

// 登录接口
loginRouter.post('/login', async (ctx) => {
  const { name, password } = (ctx.request.body ?? {}) as {
    name?: string
    password?: string
  }

  if (!name || !password) {
    ctx.body = error('用户名和密码不能为空')
    return
  }

  const [rows] = await pool.query<any[]>('SELECT * FROM users WHERE name = ?', [
    name
  ])
  const user = rows[0]

  if (!user || !verifyPassword(password, user.password)) {
    ctx.body = error('用户名或密码错误')
    return
  }

  const token = signToken({ id: user.id, name: user.name })
  ctx.body = success({ id: user.id, name: user.name, token })
})

export default loginRouter
