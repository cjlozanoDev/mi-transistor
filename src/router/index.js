import { defineRouter } from '#q-app/wrappers'
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
  START_LOCATION,
} from 'vue-router'
import routes from './routes'
import { START_SCREENS, useSettingsStore } from 'src/stores/useSettingsStore'

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE),
  })

  // Al abrir la app se va a la pantalla elegida en Ajustes. Solo en la primera
  // navegación: después se puede volver a la principal con normalidad.
  Router.beforeEach((to, from) => {
    if (from !== START_LOCATION || to.name !== 'home') return

    const { startScreen } = useSettingsStore()
    if (startScreen === 'home') return
    if (START_SCREENS.some((screen) => screen.value === startScreen)) return { name: startScreen }
  })

  return Router
})
