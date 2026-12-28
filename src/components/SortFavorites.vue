<script setup>
// Vista para ordenar las favoritas: arrastrando desde el asa o con las
// flechas. Cada cambio se guarda al momento en el store.
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import Sortable from 'sortablejs'
import { useStationsStore } from 'src/stores/useStationsStore'

const emit = defineEmits(['done'])

const stationsStore = useStationsStore()
const { t } = useI18n()

const listEl = ref(null)
const failedLogos = ref(new Set())
// Última emisora movida: se resalta un momento para no perderla de vista
const movedId = ref(null)

let sortable = null
let movedTimer = null

function move(from, to) {
  const station = stationsStore.favorites[from]
  if (!station || from === to) return
  stationsStore.moveFavorite(from, to)
  movedId.value = station.id
  clearTimeout(movedTimer)
  movedTimer = setTimeout(() => {
    movedId.value = null
  }, 1200)
}

function onImgError(station) {
  failedLogos.value = new Set([...failedLogos.value, station.id])
}

onMounted(() => {
  let nextSibling = null

  sortable = Sortable.create(listEl.value, {
    handle: '.sort-handle',
    draggable: '.sort-row',
    animation: 180,
    // Arrastre propio de la librería: el nativo de HTML5 falla en táctil
    forceFallback: true,
    fallbackOnBody: true,
    ghostClass: 'sort-row--ghost',
    fallbackClass: 'sort-row--dragging',
    // La cabecera y el pie tapan los bordes de la zona de scroll, así que el
    // desplazamiento automático tiene que empezar bastante antes del borde.
    scrollSensitivity: 160,
    scrollSpeed: 12,
    onStart: ({ item }) => {
      nextSibling = item.nextSibling
    },
    onEnd: ({ item, oldDraggableIndex, newDraggableIndex }) => {
      // Se deshace el cambio de Sortable en el DOM y lo aplica Vue desde el
      // store; si los dos movieran nodos, la lista acabaría descuadrada.
      listEl.value.insertBefore(item, nextSibling)
      move(oldDraggableIndex, newDraggableIndex)
    },
  })
})

onUnmounted(() => {
  sortable?.destroy()
  clearTimeout(movedTimer)
})
</script>

<template>
  <section class="sort-favorites">
    <div class="sort-hint">{{ t('favorites.sortHint') }}</div>

    <div ref="listEl">
      <div
        v-for="(station, index) in stationsStore.favorites"
        :key="station.id"
        class="sort-row"
        :class="{ 'sort-row--moved': movedId === station.id }"
      >
        <div class="sort-handle">
          <q-icon name="drag_handle" size="32px" />
        </div>
        <div class="sort-logo">
          <img
            v-if="station.logo && !failedLogos.has(station.id)"
            :src="station.logo"
            alt=""
            draggable="false"
            @error="onImgError(station)"
          />
          <q-icon v-else name="radio" size="26px" color="secondary" />
        </div>
        <div class="sort-name">{{ station.name }}</div>
        <q-btn
          flat
          icon="keyboard_arrow_up"
          class="sort-arrow"
          :disable="index === 0"
          :aria-label="t('favorites.moveUp', { name: station.name })"
          @click="move(index, index - 1)"
        />
        <q-btn
          flat
          icon="keyboard_arrow_down"
          class="sort-arrow"
          :disable="index === stationsStore.favorites.length - 1"
          :aria-label="t('favorites.moveDown', { name: station.name })"
          @click="move(index, index + 1)"
        />
      </div>
    </div>

    <q-page-sticky position="bottom" :offset="[0, 12]">
      <q-btn
        unelevated
        rounded
        no-caps
        color="secondary"
        icon="arrow_back"
        class="sort-done"
        :label="t('favorites.sortDone')"
        @click="emit('done')"
      />
    </q-page-sticky>
  </section>
</template>

<style scoped>
.sort-favorites {
  /* Hueco para que el botón fijo no tape la última emisora */
  padding: 16px 12px 88px;
}

.sort-hint {
  font-size: 18px;
  line-height: 1.4;
  color: #f5ecd7;
  text-align: center;
  margin-bottom: 16px;
}

.sort-row {
  display: flex;
  align-items: center;
  min-height: 68px;
  margin-bottom: 8px;
  border-radius: 16px;
  background: #2c1a0e;
  color: #f5ecd7;
  transition: background 0.3s;
}

.sort-row--moved {
  background: #5a3d17;
}

/* Hueco donde caerá la emisora */
.sort-row--ghost {
  opacity: 0.35;
}

/* Copia que sigue al dedo */
.sort-row--dragging {
  opacity: 1 !important;
  background: #5a3d17;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
}

.sort-handle {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 48px;
  flex-shrink: 0;
  color: var(--q-secondary);
  cursor: grab;
  /* Desde el asa se arrastra; el scroll queda para el resto de la fila */
  touch-action: none;
}

.sort-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
}

.sort-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sort-name {
  flex: 1;
  min-width: 0;
  padding: 8px;
  font-size: 16px;
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.sort-arrow {
  width: 48px;
  height: 56px;
  padding: 0;
  flex-shrink: 0;
  font-size: 18px;
}

.sort-done {
  min-width: 200px;
  min-height: 56px;
  font-size: 18px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
}
</style>
