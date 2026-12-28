<script setup>
import { ref, computed, watch } from 'vue'
import { useStationsStore } from 'src/stores/useStationsStore'
import { useRouter } from 'vue-router'
import SubHeader from 'src/components/SubHeader.vue'
import ListStations from 'src/components/ListStations.vue'
import SortFavorites from 'src/components/SortFavorites.vue'
import { useI18n } from 'vue-i18n'

const stationsStore = useStationsStore()
const router = useRouter()
const { t } = useI18n()

const isSorting = ref(false)
const canSort = computed(() => stationsStore.favorites.length > 1)

// Desde el reproductor se pueden quitar favoritas mientras se ordena
watch(canSort, (value) => {
  if (!value) isSorting.value = false
})
</script>

<template>
  <q-page class="bg-dark-page">
    <SubHeader :title-route="t('favorites.title')" back-name-route="home" />

    <!-- Sin favoritas -->
    <div v-if="stationsStore.favorites.length === 0" class="empty-state">
      <span class="empty-icon">📻</span>
      <div class="empty-title">{{ t('favorites.emptyTitle') }}</div>
      <div class="empty-message">{{ t('favorites.emptyMessage') }}</div>
      <q-btn
        :label="t('stations.seeAll')"
        color="secondary"
        unelevated
        rounded
        class="q-mt-lg"
        style="font-size: 16px; padding: 10px 28px"
        @click="router.push({ name: 'stations-list' })"
      />
    </div>

    <!-- Con favoritas -->
    <SortFavorites v-else-if="isSorting" @done="isSorting = false" />

    <template v-else>
      <div v-if="canSort" class="q-px-md q-pt-md">
        <q-btn
          outline
          rounded
          no-caps
          color="secondary"
          icon="swap_vert"
          class="sort-btn full-width"
          :label="t('favorites.sort')"
          @click="isSorting = true"
        />
      </div>
      <ListStations :stations="stationsStore.favorites" />
    </template>
  </q-page>
</template>

<style scoped>
.sort-btn {
  min-height: 52px;
  font-size: 18px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 32px;
  text-align: center;
  gap: 12px;
}

.empty-icon {
  font-size: 64px;
  line-height: 1;
  margin-bottom: 8px;
}

.empty-title {
  font-size: 22px;
  font-weight: 600;
  color: #f5ecd7;
}

.empty-message {
  font-size: 16px;
  color: rgba(168, 139, 106, 0.8);
  max-width: 260px;
  line-height: 1.5;
}
</style>
