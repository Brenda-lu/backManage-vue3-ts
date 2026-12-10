import { createApp } from 'vue'
import App from './App.vue'
import store from './store'
import icons from './global/register-icons'
import router from './router'
import 'normalize.css'
import './assets/css/index.less'

const app = createApp(App)
app.use(icons)
app.use(store)
app.use(router) // 路由必须在 store 之后
app.mount('#app')

console.log('hello vue3-ts')
