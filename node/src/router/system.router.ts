import Router from '@koa/router'
import pool from '../database'
import { success, error } from '../utils/result'
import { hashPassword } from '../utils/password'
import { authMiddleware, type IAuthContext } from '../middleware/auth'

const systemRouter = new Router()

// 所有接口都需要登录鉴权
systemRouter.use(authMiddleware)

// ========== 工具函数 ==========

interface MenuRow {
  id: number
  name: string
  type: number
  url: string | null
  icon: string | null
  sort: number
  permission: string | null
  parentId: number | null
  createAt: string
  updateAt: string
  children?: MenuRow[]
}

// 根据 parentId 构建菜单树
function buildMenuTree(menus: MenuRow[]): MenuRow[] {
  const map = new Map<number, MenuRow>()
  menus.forEach((menu) => map.set(menu.id, { ...menu, children: [] }))

  const roots: MenuRow[] = []
  map.forEach((menu) => {
    if (menu.parentId && map.has(menu.parentId)) {
      map.get(menu.parentId)!.children!.push(menu)
    } else {
      roots.push(menu)
    }
  })
  return roots
}

// 查询某个角色拥有的菜单树
async function getRoleMenuTree(roleId: number): Promise<MenuRow[]> {
  const [rows] = await pool.query<any[]>(
    `SELECT m.* FROM menu m
     INNER JOIN role_menu rm ON rm.menuId = m.id
     WHERE rm.roleId = ?
     ORDER BY m.sort ASC`,
    [roleId]
  )
  return buildMenuTree(rows)
}

// 从请求体中提取允许的字段(过滤掉 undefined)
function pickFields(body: any, fields: string[]) {
  const result: Record<string, any> = {}
  for (const field of fields) {
    if (body[field] !== undefined && body[field] !== null) {
      result[field] = body[field]
    }
  }
  return result
}

// 动态构建 UPDATE 的 SET 子句
function buildSet(data: Record<string, any>) {
  const keys = Object.keys(data)
  const set = keys.map((key) => `\`${key}\` = ?`).join(', ')
  return { set, values: keys.map((key) => data[key]) }
}

// 查询用户详情(包含 role、department)
async function getUserDetail(id: number) {
  const [rows] = await pool.query<any[]>('SELECT * FROM users WHERE id = ?', [
    id
  ])
  const user = rows[0]
  if (!user) return null

  const [roleRows] = await pool.query<any[]>(
    'SELECT * FROM role WHERE id = ?',
    [user.roleId]
  )
  const [deptRows] = await pool.query<any[]>(
    'SELECT * FROM department WHERE id = ?',
    [user.departmentId]
  )

  const { password, ...rest } = user
  return { ...rest, role: roleRows[0] ?? null, department: deptRows[0] ?? null }
}

// 保存角色菜单(先删后插)
async function saveRoleMenus(roleId: number, menuList?: number[]) {
  if (!Array.isArray(menuList)) return
  await pool.query('DELETE FROM role_menu WHERE roleId = ?', [roleId])
  if (menuList.length) {
    const values = menuList.map((menuId) => [roleId, menuId])
    await pool.query('INSERT INTO role_menu (roleId, menuId) VALUES ?', [
      values
    ])
  }
}

// ========== 验证登录 ==========
systemRouter.get('/test', async (ctx) => {
  const { user } = ctx as unknown as IAuthContext
  ctx.body = success(user)
})

// ========== 用户管理 ==========

// 用户列表
systemRouter.post('/users/list', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const offset = Number(body.offset ?? 0)
  const size = Number(body.size ?? 10)

  const conditions: string[] = []
  const params: any[] = []
  if (body.name) {
    conditions.push('name LIKE ?')
    params.push(`%${body.name}%`)
  }
  if (body.realname) {
    conditions.push('realname LIKE ?')
    params.push(`%${body.realname}%`)
  }
  if (body.cellphone) {
    conditions.push('cellphone LIKE ?')
    params.push(`%${body.cellphone}%`)
  }
  if (body.enable !== undefined && body.enable !== '') {
    conditions.push('enable = ?')
    params.push(Number(body.enable))
  }
  if (Array.isArray(body.createAt) && body.createAt.length === 2) {
    const [start, end] = body.createAt
    if (start) {
      conditions.push('createAt >= ?')
      params.push(`${start} 00:00:00`)
    }
    if (end) {
      conditions.push('createAt <= ?')
      params.push(`${end} 23:59:59`)
    }
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const [countRows] = await pool.query<any[]>(
    `SELECT COUNT(*) AS total FROM users ${where}`,
    params
  )
  const [listRows] = await pool.query<any[]>(
    `SELECT id, name, realname, cellphone, enable, departmentId, roleId, createAt, updateAt
     FROM users ${where}
     ORDER BY id ASC
     LIMIT ? OFFSET ?`,
    [...params, size, offset]
  )

  ctx.body = success({ totalCount: countRows[0].total, list: listRows })
})

// 新建用户
systemRouter.post('/users', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { name, realname, password, cellphone, departmentId, roleId } = body

  if (!name || !password) {
    ctx.body = error('用户名和密码不能为空')
    return
  }

  const [existRows] = await pool.query<any[]>(
    'SELECT id FROM users WHERE name = ?',
    [name]
  )
  if (existRows.length) {
    ctx.body = error('用户名已存在')
    return
  }

  const hashed = hashPassword(password)
  const [result] = await pool.query(
    `INSERT INTO users (name, realname, password, cellphone, enable, departmentId, roleId, createAt, updateAt)
     VALUES (?, ?, ?, ?, 1, ?, ?, NOW(), NOW())`,
    [
      name,
      realname ?? null,
      hashed,
      cellphone ?? null,
      departmentId ?? null,
      roleId ?? null
    ]
  )

  ctx.body = success({ id: (result as any).insertId })
})

// 查询单个用户
systemRouter.get('/users/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const user = await getUserDetail(id)
  if (!user) {
    ctx.body = error('用户不存在')
    return
  }
  ctx.body = success(user)
})

// 修改用户
systemRouter.patch('/users/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const body = (ctx.request.body ?? {}) as any

  const data = pickFields(body, [
    'name',
    'realname',
    'cellphone',
    'enable',
    'departmentId',
    'roleId'
  ])
  if (body.password) {
    data.password = hashPassword(body.password)
  }

  if (Object.keys(data).length) {
    const { set, values } = buildSet(data)
    await pool.query(`UPDATE users SET ${set}, updateAt = NOW() WHERE id = ?`, [
      ...values,
      id
    ])
  }
  ctx.body = success(null)
})

// 删除用户
systemRouter.delete('/users/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  await pool.query('DELETE FROM users WHERE id = ?', [id])
  ctx.body = success(null)
})

// ========== 部门管理 ==========

systemRouter.post('/department', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { name, parentId, leader } = body
  if (!name) {
    ctx.body = error('部门名称不能为空')
    return
  }
  const [result] = await pool.query(
    `INSERT INTO department (name, leader, parentId, createAt, updateAt)
     VALUES (?, ?, ?, NOW(), NOW())`,
    [name, leader ?? null, parentId ?? null]
  )
  ctx.body = success({ id: (result as any).insertId })
})

// 部门列表(POST, 文档 v2)
systemRouter.post('/department/list', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const offset = Number(body.offset ?? 0)
  const size = Number(body.size ?? 10)

  const conditions: string[] = []
  const params: any[] = []
  if (body.name) {
    conditions.push('name LIKE ?')
    params.push(`%${body.name}%`)
  }
  if (body.leader) {
    conditions.push('leader LIKE ?')
    params.push(`%${body.leader}%`)
  }
  if (Array.isArray(body.createAt) && body.createAt.length === 2) {
    const [start, end] = body.createAt
    if (start) {
      conditions.push('createAt >= ?')
      params.push(`${start} 00:00:00`)
    }
    if (end) {
      conditions.push('createAt <= ?')
      params.push(`${end} 23:59:59`)
    }
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const [countRows] = await pool.query<any[]>(
    `SELECT COUNT(*) AS total FROM department ${where}`,
    params
  )
  const [listRows] = await pool.query<any[]>(
    `SELECT * FROM department ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  )
  ctx.body = success({ totalCount: countRows[0].total, list: listRows })
})

// 部门列表(GET, 文档 v1)
systemRouter.get('/department', async (ctx) => {
  const offset = Number(ctx.query.offset ?? 0)
  const size = Number(ctx.query.size ?? 10)
  const [countRows] = await pool.query<any[]>(
    'SELECT COUNT(*) AS total FROM department'
  )
  const [listRows] = await pool.query<any[]>(
    'SELECT * FROM department ORDER BY id ASC LIMIT ? OFFSET ?',
    [size, offset]
  )
  ctx.body = success({ totalCount: countRows[0].total, list: listRows })
})

// 查询单个部门
systemRouter.get('/department/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const [rows] = await pool.query<any[]>(
    'SELECT * FROM department WHERE id = ?',
    [id]
  )
  ctx.body = success(rows[0] ?? null)
})

// 修改部门
systemRouter.patch('/department/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const data = pickFields(ctx.request.body ?? {}, [
    'name',
    'leader',
    'parentId'
  ])
  if (Object.keys(data).length) {
    const { set, values } = buildSet(data)
    await pool.query(
      `UPDATE department SET ${set}, updateAt = NOW() WHERE id = ?`,
      [...values, id]
    )
  }
  ctx.body = success(null)
})

// 删除部门
systemRouter.delete('/department/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  await pool.query('DELETE FROM department WHERE id = ?', [id])
  ctx.body = success(null)
})

// ========== 角色管理 ==========

systemRouter.post('/role', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { name, intro } = body
  if (!name) {
    ctx.body = error('角色名称不能为空')
    return
  }
  const [result] = await pool.query(
    'INSERT INTO role (name, intro, createAt, updateAt) VALUES (?, ?, NOW(), NOW())',
    [name, intro ?? null]
  )
  const roleId = (result as any).insertId
  await saveRoleMenus(roleId, body.menuList)
  ctx.body = success({ id: roleId })
})

// 角色列表
systemRouter.post('/role/list', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const offset = Number(body.offset ?? 0)
  const size = Number(body.size ?? 100)

  const [countRows] = await pool.query<any[]>(
    'SELECT COUNT(*) AS total FROM role'
  )
  const [listRows] = await pool.query<any[]>(
    'SELECT * FROM role ORDER BY id ASC LIMIT ? OFFSET ?',
    [size, offset]
  )

  const list = []
  for (const role of listRows) {
    const menuList = await getRoleMenuTree(role.id)
    list.push({ ...role, menuList })
  }
  ctx.body = success({ totalCount: countRows[0].total, list })
})

// 查询单个角色
systemRouter.get('/role/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const [rows] = await pool.query<any[]>('SELECT * FROM role WHERE id = ?', [
    id
  ])
  if (!rows[0]) {
    ctx.body = error('角色不存在')
    return
  }
  const menuList = await getRoleMenuTree(id)
  ctx.body = success({ ...rows[0], menuList })
})

// 修改角色
systemRouter.patch('/role/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const body = (ctx.request.body ?? {}) as any

  const data = pickFields(body, ['name', 'intro'])
  if (Object.keys(data).length) {
    const { set, values } = buildSet(data)
    await pool.query(`UPDATE role SET ${set}, updateAt = NOW() WHERE id = ?`, [
      ...values,
      id
    ])
  }
  if (Array.isArray(body.menuList)) {
    await saveRoleMenus(id, body.menuList)
  }
  ctx.body = success(null)
})

// 删除角色
systemRouter.delete('/role/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  await pool.query('DELETE FROM role_menu WHERE roleId = ?', [id])
  await pool.query('DELETE FROM role WHERE id = ?', [id])
  ctx.body = success(null)
})

// ========== 菜单管理 ==========

systemRouter.post('/menu', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { name, type, url, icon, sort, permission, parentId } = body
  if (!name) {
    ctx.body = error('菜单名称不能为空')
    return
  }
  const [result] = await pool.query(
    `INSERT INTO menu (name, type, url, icon, sort, permission, parentId, createAt, updateAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      name,
      type ?? 1,
      url ?? null,
      icon ?? null,
      sort ?? 0,
      permission ?? '',
      parentId ?? null
    ]
  )
  ctx.body = success({ id: (result as any).insertId })
})

// 菜单列表(完整菜单树)
systemRouter.post('/menu/list', async (ctx) => {
  const [rows] = await pool.query<any[]>('SELECT * FROM menu ORDER BY sort ASC')
  ctx.body = success({ totalCount: rows.length, list: buildMenuTree(rows) })
})

// 菜单列表(GET, 文档 v1)
systemRouter.get('/menu', async (ctx) => {
  const [rows] = await pool.query<any[]>('SELECT * FROM menu ORDER BY sort ASC')
  ctx.body = success({ totalCount: rows.length, list: buildMenuTree(rows) })
})

// 完整菜单树(文档 v1)
systemRouter.get('/menu/tree', async (ctx) => {
  const [rows] = await pool.query<any[]>('SELECT * FROM menu ORDER BY sort ASC')
  ctx.body = success(buildMenuTree(rows))
})

// 查询单个菜单
systemRouter.get('/menu/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const [rows] = await pool.query<any[]>('SELECT * FROM menu WHERE id = ?', [
    id
  ])
  ctx.body = success(rows[0] ?? null)
})

// 修改菜单
systemRouter.patch('/menu/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const data = pickFields(ctx.request.body ?? {}, [
    'name',
    'type',
    'url',
    'icon',
    'sort',
    'permission',
    'parentId'
  ])
  if (Object.keys(data).length) {
    const { set, values } = buildSet(data)
    await pool.query(`UPDATE menu SET ${set}, updateAt = NOW() WHERE id = ?`, [
      ...values,
      id
    ])
  }
  ctx.body = success(null)
})

// 删除菜单
systemRouter.delete('/menu/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  await pool.query('DELETE FROM role_menu WHERE menuId = ?', [id])
  await pool.query('DELETE FROM menu WHERE id = ?', [id])
  ctx.body = success(null)
})

// ========== 高级查询(角色-菜单) ==========

// 查询角色菜单树
systemRouter.get('/role/:id/menu', async (ctx) => {
  const roleId = Number(ctx.params.id)
  ctx.body = success(await getRoleMenuTree(roleId))
})

// 查询角色菜单 ids
systemRouter.get('/role/:id/menuIds', async (ctx) => {
  const roleId = Number(ctx.params.id)
  const [rows] = await pool.query<any[]>(
    'SELECT menuId FROM role_menu WHERE roleId = ?',
    [roleId]
  )
  ctx.body = success(rows.map((item) => item.menuId))
})

// 给角色分配权限
systemRouter.post('/role/assign', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { roleId, menuList } = body
  if (!roleId) {
    ctx.body = error('roleId 不能为空')
    return
  }
  await saveRoleMenus(Number(roleId), menuList)
  ctx.body = success(null)
})

// ========== 商品分类管理 ==========

systemRouter.post('/category', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { name } = body
  if (!name) {
    ctx.body = error('分类名称不能为空')
    return
  }
  const [result] = await pool.query(
    'INSERT INTO category (name, createAt, updateAt) VALUES (?, NOW(), NOW())',
    [name]
  )
  ctx.body = success({ id: (result as any).insertId })
})

systemRouter.post('/category/list', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const offset = Number(body.offset ?? 0)
  const size = Number(body.size ?? 10)

  const conditions: string[] = []
  const params: any[] = []
  if (body.name) {
    conditions.push('name LIKE ?')
    params.push(`%${body.name}%`)
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const [countRows] = await pool.query<any[]>(
    `SELECT COUNT(*) AS total FROM category ${where}`,
    params
  )
  const [listRows] = await pool.query<any[]>(
    `SELECT * FROM category ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  )
  ctx.body = success({ totalCount: countRows[0].total, list: listRows })
})

systemRouter.get('/category/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const [rows] = await pool.query<any[]>(
    'SELECT * FROM category WHERE id = ?',
    [id]
  )
  ctx.body = success(rows[0] ?? null)
})

systemRouter.patch('/category/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const data = pickFields(ctx.request.body ?? {}, ['name'])
  if (Object.keys(data).length) {
    const { set, values } = buildSet(data)
    await pool.query(
      `UPDATE category SET ${set}, updateAt = NOW() WHERE id = ?`,
      [...values, id]
    )
  }
  ctx.body = success(null)
})

systemRouter.delete('/category/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  await pool.query('DELETE FROM category WHERE id = ?', [id])
  ctx.body = success(null)
})

// ========== 商品管理 ==========

const GOODS_FIELDS = [
  'name',
  'oldPrice',
  'newPrice',
  'desc',
  'status',
  'imgUrl',
  'inventoryCount',
  'saleCount',
  'favorCount',
  'address',
  'categoryId'
]

// 创建商品(前端使用 POST)
systemRouter.post('/goods', async (ctx) => {
  const data = pickFields(ctx.request.body ?? {}, GOODS_FIELDS)
  if (!data.name) {
    ctx.body = error('商品名称不能为空')
    return
  }
  const keys = Object.keys(data)
  const columns = keys.map((key) => `\`${key}\``).join(', ')
  const placeholders = keys.map(() => '?').join(', ')
  const [result] = await pool.query(
    `INSERT INTO goods (${columns}, createAt, updateAt) VALUES (${placeholders}, NOW(), NOW())`,
    keys.map((key) => data[key])
  )
  ctx.body = success({ id: (result as any).insertId })
})

// 创建商品(文档使用 PATCH)
systemRouter.patch('/goods', async (ctx) => {
  const data = pickFields(ctx.request.body ?? {}, GOODS_FIELDS)
  if (!data.name) {
    ctx.body = error('商品名称不能为空')
    return
  }
  const keys = Object.keys(data)
  const columns = keys.map((key) => `\`${key}\``).join(', ')
  const placeholders = keys.map(() => '?').join(', ')
  const [result] = await pool.query(
    `INSERT INTO goods (${columns}, createAt, updateAt) VALUES (${placeholders}, NOW(), NOW())`,
    keys.map((key) => data[key])
  )
  ctx.body = success({ id: (result as any).insertId })
})

// 商品列表
systemRouter.post('/goods/list', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const offset = Number(body.offset ?? 0)
  const size = Number(body.size ?? 10)
  const [countRows] = await pool.query<any[]>(
    'SELECT COUNT(*) AS total FROM goods'
  )
  const [listRows] = await pool.query<any[]>(
    'SELECT * FROM goods ORDER BY id ASC LIMIT ? OFFSET ?',
    [size, offset]
  )
  ctx.body = success({ totalCount: countRows[0].total, list: listRows })
})

// 查询单个商品
systemRouter.get('/goods/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const [rows] = await pool.query<any[]>('SELECT * FROM goods WHERE id = ?', [
    id
  ])
  ctx.body = success(rows[0] ?? null)
})

// 修改商品
systemRouter.patch('/goods/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  const data = pickFields(ctx.request.body ?? {}, GOODS_FIELDS)
  if (Object.keys(data).length) {
    const { set, values } = buildSet(data)
    await pool.query(`UPDATE goods SET ${set}, updateAt = NOW() WHERE id = ?`, [
      ...values,
      id
    ])
  }
  ctx.body = success(null)
})

// 删除商品
systemRouter.delete('/goods/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  await pool.query('DELETE FROM goods WHERE id = ?', [id])
  ctx.body = success(null)
})

// ========== 故事杂谈 ==========

systemRouter.post('/story', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const { title, content } = body
  if (!title) {
    ctx.body = error('标题不能为空')
    return
  }
  const [result] = await pool.query(
    'INSERT INTO story (title, content, createAt, updateAt) VALUES (?, ?, NOW(), NOW())',
    [title, content ?? null]
  )
  ctx.body = success({ id: (result as any).insertId })
})

// 故事列表(GET, 文档 v1)
systemRouter.get('/story', async (ctx) => {
  const [rows] = await pool.query<any[]>('SELECT * FROM story ORDER BY id ASC')
  ctx.body = success({ totalCount: rows.length, list: rows })
})

// 故事列表(POST, 文档 v2)
systemRouter.post('/story/list', async (ctx) => {
  const body = (ctx.request.body ?? {}) as any
  const offset = Number(body.offset ?? 0)
  const size = Number(body.size ?? 10)
  const [countRows] = await pool.query<any[]>(
    'SELECT COUNT(*) AS total FROM story'
  )
  const [listRows] = await pool.query<any[]>(
    'SELECT * FROM story ORDER BY id ASC LIMIT ? OFFSET ?',
    [size, offset]
  )
  ctx.body = success({ totalCount: countRows[0].total, list: listRows })
})

export default systemRouter
