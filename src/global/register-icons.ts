import type { App } from 'vue'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

export default (app: App<Element>) => {
  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
  }
}

// 等价于
// export default {
//   install(app: App) { }
// }
