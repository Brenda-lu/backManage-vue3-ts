import 'dotenv/config'

// 服务端口
export const SERVER_PORT = Number(process.env.SERVER_PORT ?? 8000)

// MySQL 连接配置
export const MYSQL_CONFIG = {
  host: process.env.MYSQL_HOST ?? 'localhost',
  port: Number(process.env.MYSQL_PORT ?? 3306),
  database: process.env.MYSQL_DATABASE ?? 'cms',
  user: process.env.MYSQL_USER ?? 'root',
  password: process.env.MYSQL_PASSWORD ?? ''
}

// JWT 鉴权配置
export const JWT_CONFIG = {
  secret: process.env.JWT_SECRET ?? 'cms_vue3_ts_secret',
  expiresIn: process.env.JWT_EXPIRES_IN ?? '1d'
}
