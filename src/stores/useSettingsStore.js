import { defineStore } from 'pinia'
import { DEFAULT_LOCALE } from 'src/i18n'

// Pantallas con las que se puede abrir la app: `value` es el nombre de la ruta
// y `labelKey` su texto en src/i18n.
export const DEFAULT_START_SCREEN = 'home'
export const START_SCREENS = [
  { value: DEFAULT_START_SCREEN, labelKey: 'settings.startScreenHome' },
  { value: 'favorites-stations', labelKey: 'home.favoritesTitle' },
  { value: 'stations-list', labelKey: 'home.stationsTitle' },
  { value: 'recents-stations', labelKey: 'home.recentTitle' },
]

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    locale: DEFAULT_LOCALE,
    startScreen: DEFAULT_START_SCREEN,
  }),
  actions: {
    setLocale(locale) {
      this.locale = locale
    },
    setStartScreen(startScreen) {
      this.startScreen = startScreen
    },
  },
  persist: {
    key: 'settings-v1',
  },
})
