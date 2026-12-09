import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import mysql from 'mysql2/promise'
import { MYSQL_CONFIG } from '../config'

// 初始化数据库: 执行 sql/init.sql(建库、建表、写入种子数据)
async function initDatabase() {
  const sqlPath = path.resolve(process.cwd(), 'sql', 'init.sql')
  const sql = fs.readFileSync(sqlPath, 'utf8')

  // 不指定 database, 以便执行 CREATE DATABASE / USE 语句
  const connection = await mysql.createConnection({
    host: MYSQL_CONFIG.host,
    port: MYSQL_CONFIG.port,
    user: MYSQL_CONFIG.user,
    password: MYSQL_CONFIG.password,
    multipleStatements: true
  })

  try {
    await connection.query(sql)
    console.log(`数据库初始化成功: ${MYSQL_CONFIG.database}`)
  } finally {
    await connection.end()
  }
}

initDatabase().catch((err) => {
  console.error('数据库初始化失败:', err)
  process.exit(1)
})
