import Koa from 'koa'
import cors from '@koa/cors'
import bodyParser from 'koa-bodyparser'
import { registerRouters } from '../router'

// 创建 Koa 应用
const app = new Koa()

// 统一错误处理(避免接口异常时返回 HTML, 统一返回 JSON)
app.use(async (ctx, next) => {
  try {
    await next()
  } catch (err) {
    console.error(err)
    ctx.status = 500
    ctx.body = { code: 500, message: '服务器内部错误' }
  }
})

// 跨域处理(前端本地开发服务器与后端端口不同)
app.use(cors())

// 解析 JSON 请求体
app.use(bodyParser())

// 统一注册路由
registerRouters(app)

export default app
