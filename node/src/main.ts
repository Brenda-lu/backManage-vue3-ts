import app from './app'
import { SERVER_PORT } from './config'

// 启动服务
app.listen(SERVER_PORT, () => {
  console.log(`服务器启动成功: http://localhost:${SERVER_PORT}`)
})
