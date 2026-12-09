import mysql from 'mysql2/promise'
import { MYSQL_CONFIG } from './config'

// 创建 MySQL 连接池(连接按需创建)
const pool = mysql.createPool({
  host: MYSQL_CONFIG.host,
  port: MYSQL_CONFIG.port,
  database: MYSQL_CONFIG.database,
  user: MYSQL_CONFIG.user,
  password: MYSQL_CONFIG.password,
  waitForConnections: true,
  connectionLimit: 10
})

export default pool
