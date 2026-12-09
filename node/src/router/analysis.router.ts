import Router from '@koa/router'
import pool from '../database'
import { success } from '../utils/result'
import { authMiddleware } from '../middleware/auth'

const analysisRouter = new Router()

// 所有接口都需要登录鉴权
analysisRouter.use(authMiddleware)

// 首页统计卡片数据(商品总销量/收藏/库存/销售额)
analysisRouter.get('/goods/amount/list', async (ctx) => {
  const [rows] = await pool.query<any[]>(
    `SELECT
       COALESCE(SUM(saleCount), 0) AS salesCount,
       COALESCE(SUM(favorCount), 0) AS favorCount,
       COALESCE(SUM(inventoryCount), 0) AS inventoryCount,
       COALESCE(SUM(saleCount * newPrice), 0) AS saleroom
     FROM goods`
  )
  const data = rows[0] ?? {
    salesCount: 0,
    favorCount: 0,
    inventoryCount: 0,
    saleroom: 0
  }

  ctx.body = success([
    {
      amount: 'sales',
      title: '商品总销量',
      tips: '所有商品的总销量',
      number1: Number(data.salesCount),
      number2: Number(data.salesCount),
      subtitle: '商品总销量'
    },
    {
      amount: 'favor',
      title: '商品总收藏',
      tips: '所有商品的总收藏',
      number1: Number(data.favorCount),
      number2: Number(data.favorCount),
      subtitle: '商品总收藏'
    },
    {
      amount: 'inventory',
      title: '商品总库存',
      tips: '所有商品的总库存',
      number1: Number(data.inventoryCount),
      number2: Number(data.inventoryCount),
      subtitle: '商品总库存'
    },
    {
      amount: 'saleroom',
      title: '商品总销售额',
      tips: '所有商品的总销售额',
      number1: Number(data.saleroom),
      number2: Number(data.saleroom),
      subtitle: '商品总销售额'
    }
  ])
})

// 每个分类商品的个数(饼图/玫瑰图)
analysisRouter.get('/goods/category/count', async (ctx) => {
  const [rows] = await pool.query<any[]>(
    `SELECT c.id, c.name, COUNT(g.id) AS goodsCount
     FROM category c
     LEFT JOIN goods g ON g.categoryId = c.id
     GROUP BY c.id, c.name
     ORDER BY c.id ASC`
  )
  ctx.body = success(rows)
})

// 每个分类商品的销量(折线图)
analysisRouter.get('/goods/category/sale', async (ctx) => {
  const [rows] = await pool.query<any[]>(
    `SELECT c.id, c.name, COALESCE(SUM(g.saleCount), 0) AS goodsCount
     FROM category c
     LEFT JOIN goods g ON g.categoryId = c.id
     GROUP BY c.id, c.name
     ORDER BY c.id ASC`
  )
  ctx.body = success(rows)
})

// 每个分类商品的收藏(柱状图)
analysisRouter.get('/goods/category/favor', async (ctx) => {
  const [rows] = await pool.query<any[]>(
    `SELECT c.id, c.name, COALESCE(SUM(g.favorCount), 0) AS goodsFavor
     FROM category c
     LEFT JOIN goods g ON g.categoryId = c.id
     GROUP BY c.id, c.name
     ORDER BY c.id ASC`
  )
  ctx.body = success(rows)
})

// 销量前 10 的商品
analysisRouter.get('/goods/sale/top10', async (ctx) => {
  const [rows] = await pool.query<any[]>(
    `SELECT id, name, saleCount
     FROM goods
     ORDER BY saleCount DESC
     LIMIT 10`
  )
  ctx.body = success(rows)
})

// 不同城市的销量数据(地图)
analysisRouter.get('/goods/address/sale', async (ctx) => {
  const [rows] = await pool.query<any[]>(
    `SELECT address, SUM(saleCount) AS count
     FROM goods
     WHERE address IS NOT NULL AND address != ''
     GROUP BY address
     ORDER BY count DESC`
  )
  ctx.body = success(rows)
})

export default analysisRouter
