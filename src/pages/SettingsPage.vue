<script setup>
import { useI18n } from 'vue-i18n'
import SubHeader from 'src/components/SubHeader.vue'
import { START_SCREENS, useSettingsStore } from 'src/stores/useSettingsStore'
import { LANGUAGES } from 'src/i18n'

const { t } = useI18n()
const settingsStore = useSettingsStore()
</script>

<template>
  <q-page class="bg-dark-page">
    <SubHeader :title-route="t('settings.title')" back-name-route="home" />

    <div class="settings-content">
      <div class="section-title">
        <q-icon name="translate" size="22px" class="q-mr-sm" />
        {{ t('settings.language') }}
      </div>

      <q-list dark class="option-list">
        <q-item
          v-for="language in LANGUAGES"
          :key="language.value"
          clickable
          v-ripple
          class="option-item"
          :active="settingsStore.locale === language.value"
          active-class="option-item--active"
          @click="settingsStore.setLocale(language.value)"
        >
          <q-item-section class="option-item__label">{{ language.label }}</q-item-section>
          <q-item-section side>
            <q-icon
              v-if="settingsStore.locale === language.value"
              name="check_circle"
              color="secondary"
              size="28px"
            />
          </q-item-section>
        </q-item>
      </q-list>

      <div class="section-title section-title--next">
        <q-icon name="home" size="22px" class="q-mr-sm" />
        {{ t('settings.startScreen') }}
      </div>

      <q-list dark class="option-list">
        <q-item
          v-for="screen in START_SCREENS"
          :key="screen.value"
          clickable
          v-ripple
          class="option-item"
          :active="settingsStore.startScreen === screen.value"
          active-class="option-item--active"
          @click="settingsStore.setStartScreen(screen.value)"
        >
          <q-item-section class="option-item__label">{{ t(screen.labelKey) }}</q-item-section>
          <q-item-section side>
            <q-icon
              v-if="settingsStore.startScreen === screen.value"
              name="check_circle"
              color="secondary"
              size="28px"
            />
          </q-item-section>
        </q-item>
      </q-list>
    </div>
  </q-page>
</template>

<style scoped>
.settings-content {
  padding: 24px 16px 40px;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: 600;
  color: rgba(200, 146, 42, 0.9);
  margin: 0 4px 12px;
}

.section-title--next {
  margin-top: 32px;
}

.option-list {
  background: rgba(44, 26, 14, 0.6);
  border-radius: 20px;
  overflow: hidden;
}

.option-item {
  min-height: 60px;
  color: #f5ecd7;
}

.option-item + .option-item {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.option-item__label {
  font-size: 18px;
}

.option-item--active {
  background: rgba(200, 146, 42, 0.15);
  color: #f5ecd7;
  font-weight: 600;
}
</style>
