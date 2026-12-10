import type { RouteRecordRaw } from 'vue-router'

// 加载本地路由
export function loadLocalRoutes() {
  const routerRoutes: RouteRecordRaw[] = []

  const files: Record<string, any> = import.meta.glob('@/router/main/**/*.ts', { eager: true })
  for (const k in files) {
    routerRoutes.push(files[k].default)
  }

  return routerRoutes
}

// 菜单映射为路由
export let firstMenu: any = null
export function mapMenusToRoutes(userMenus: any[]) {
  // 每次登录都重新计算第一个菜单，避免残留上一次登录用户的数据
  firstMenu = null
  const localRoutes = loadLocalRoutes()

  const apiMatchRoutes: RouteRecordRaw[] = []
  for (const item of userMenus) {
    for (const subItem of item.children) {
      const matchRoute = localRoutes.find((_) => _.path === subItem.url)
      if (matchRoute) {
        // 一个一级菜单下可能有多个子路由，父级重定向只需添加一次：访问父路径时跳转到第一个命中的子路由
        if (!apiMatchRoutes.find((_) => _.path === item.url)) {
          apiMatchRoutes.push({ path: item.url, redirect: matchRoute.path })
        }
        apiMatchRoutes.push(matchRoute)
      }
      if (!firstMenu && matchRoute) {
        firstMenu = subItem
      }
    }
  }

  return apiMatchRoutes
}

// 路径映射为菜单
export function mapPathToMenu(path: string, userMenus: any[]) {
  for (const item of userMenus) {
    for (const subItem of item.children) {
      if (subItem.url === path) {
        return subItem
      }
    }
  }
}

interface IBreadcrumb {
  name: string
  path: string
}
// 路径映射为面包屑
export function mapPathToBreadcrumbs(path: string, userMenus: any[]) {
  const breadcrumbs: IBreadcrumb[] = []

  for (const item of userMenus) {
    for (const subItem of item.children) {
      if (subItem.url === path) {
        breadcrumbs.push({ name: item.name, path: item.url })
        breadcrumbs.push({ name: subItem.name, path: subItem.url })
      }
    }
  }

  return breadcrumbs
}

export function mapMenuListToIds(menuList: any[]) {
  const menuIds: number[] = []

  function innerFn(menus: any) {
    for (const item of menus) {
      if (item.children && item.children.length > 0) {
        innerFn(item.children)
      } else {
        menuIds.push(item.id)
      }
    }
  }
  innerFn(menuList)

  return menuIds
}

export function mapMenusToPermissions(menuList: any[]) {
  const permissionIds: string[] = []

  function innerFn(menus: any) {
    for (const k of menus) {
      if (k.type === 3) {
        permissionIds.push(k.permission)
      } else {
        innerFn(k.children ?? [])
      }
    }
  }
  innerFn(menuList)

  return permissionIds
}
