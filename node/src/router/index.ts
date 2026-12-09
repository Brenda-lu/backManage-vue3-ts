import type Koa from 'koa'
import loginRouter from './login.router'
import analysisRouter from './analysis.router'
import systemRouter from './system.router'

// 注册所有路由(顺序很重要: 具体路由需在通用路由之前注册)
export function registerRouters(app: Koa) {
  app.use(loginRouter.routes()).use(loginRouter.allowedMethods())
  app.use(analysisRouter.routes()).use(analysisRouter.allowedMethods())
  app.use(systemRouter.routes()).use(systemRouter.allowedMethods())
}
