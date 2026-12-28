<script setup>
// Popups de arranque. Se monta una sola vez, en App.vue, para que salgan sea
// cual sea la pantalla con la que se abre la app (ver startScreen en
// useSettingsStore) y no se repitan al navegar.
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { Capacitor } from '@capacitor/core'
import { AppUpdate, AppUpdateAvailability } from '@capawesome/capacitor-app-update'
import ChangelogDialog from 'src/components/ChangelogDialog.vue'
import { useChangelogStore } from 'src/stores/useChangelogStore'
import { useMessagesStore } from 'src/stores/useMessagesStore'
import { CHANGELOG } from 'src/data/changelog'
import { fetchActiveMessages } from 'src/services/messages'
import { openPlayStore, useReviewPrompt } from 'src/composables/useReviewPrompt'

const $q = useQuasar()
const { t, locale } = useI18n()
const changelogStore = useChangelogStore()
const messagesStore = useMessagesStore()
const { maybeShowReviewPrompt } = useReviewPrompt()

const showChangelog = ref(false)
const latestChangelogEntry = CHANGELOG[0]

const showMessage = ref(false)
const currentMessage = ref(null)
const currentMessageTitle = computed(() => {
  const title = currentMessage.value?.title
  return title ? (title[locale.value] ?? title.es ?? null) : null
})

function checkChangelog() {
  const latestVersion = latestChangelogEntry.version

  // lastSeenVersion === null solo puede pasar en una instalación realmente
  // nueva (boot/pinia.js siembra '' para quien ya tenía la app instalada):
  // no vivió ninguna novedad anterior, así que no se le muestra nada.
  if (changelogStore.lastSeenVersion === null) {
    changelogStore.markSeen(latestVersion)
    return false
  }

  if (changelogStore.hasUnseenVersion(latestVersion)) {
    showChangelog.value = true
    changelogStore.markSeen(latestVersion)
    return true
  }
  return false
}

function showPendingMessage(messages) {
  const message = messages.find((msg) => !messagesStore.isShown(msg.id))
  if (!message) return false

  currentMessage.value = message
  showMessage.value = true
  messagesStore.markShown(message.id)
  return true
}

// Solo comprueba si hay actualización; el popup lo muestra showUpdateDialog()
async function isUpdateAvailable() {
  // La comprobación solo funciona en el dispositivo (Android/iOS), no en el navegador
  if (!Capacitor.isNativePlatform()) return false
  try {
    const info = await AppUpdate.getAppUpdateInfo()
    return info.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE
  } catch {
    // Si la comprobación falla (sin conexión, no instalada desde Play, etc.) no molestamos al usuario
    return false
  }
}

function showUpdateDialog() {
  $q.dialog({
    title: t('update.title'),
    message: t('update.message'),
    html: true,
    persistent: true,
    ok: {
      label: t('update.ok'),
      color: 'primary',
      unelevated: true,
    },
    cancel: {
      label: t('update.cancel'),
      flat: true,
      color: 'grey-7',
    },
  }).onOk(() => {
    openPlayStore()
  })
}

// Popups de arranque: como mucho UNO por sesión, para no encadenar varios
// seguidos. Prioridad: actualización > mensaje programado (caduca) >
// novedades (si se aplazan salen en el siguiente arranque, porque solo se
// marcan como vistas al mostrarse) > reseña (ya tiene su propio aplazamiento).
async function showLaunchDialog() {
  const [updateAvailable, messages] = await Promise.all([
    isUpdateAvailable(),
    fetchActiveMessages(),
  ])

  if (updateAvailable) {
    showUpdateDialog()
    return
  }
  if (showPendingMessage(messages)) return
  if (checkChangelog()) return
  if (Capacitor.isNativePlatform()) maybeShowReviewPrompt()
}

onMounted(showLaunchDialog)
</script>

<template>
  <ChangelogDialog v-model="showChangelog" :entry="latestChangelogEntry" />
  <ChangelogDialog
    v-if="currentMessage"
    v-model="showMessage"
    :entry="currentMessage"
    :title="currentMessageTitle"
  />
</template>
