<template>
  <div ref="containerRef" class="hyperspeed-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const containerRef = ref(null)
let app = null

onMounted(() => {
  if (!containerRef.value) return

  import('../composables/useHyperspeed.js').then(({ createHyperspeed }) => {
    try {
      app = createHyperspeed(containerRef.value, {
        distortion: 'turbulentDistortion',
        length: 400,
        roadWidth: 10,
        islandWidth: 2,
        lanesPerRoad: 3,
        fov: 90,
        fovSpeedUp: 150,
        speedUp: 2,
        carLightsFade: 0.4,
        totalSideLightSticks: 20,
        lightPairsPerRoadWay: 40,
        shoulderLinesWidthPercentage: 0.05,
        brokenLinesWidthPercentage: 0.1,
        brokenLinesLengthPercentage: 0.5,
        lightStickWidth: [0.12, 0.5],
        lightStickHeight: [1.3, 1.7],
        movingAwaySpeed: [60, 80],
        movingCloserSpeed: [-120, -160],
        carLightsLength: [12, 80],
        carLightsRadius: [0.05, 0.14],
        carWidthPercentage: [0.3, 0.5],
        carShiftX: [-0.8, 0.8],
        carFloorSeparation: [0, 5],
        colors: {
          roadColor: 0x060610,
          islandColor: 0x080816,
          background: 0x05050d,
          shoulderLines: 0x333355,
          brokenLines: 0x2a2a4a,
          leftCars: [0x0a84ff, 0x6366f1, 0x8b5cf6],
          rightCars: [0xa78bfa, 0x818cf8, 0x38bdf8],
          sticks: 0x6366f1
        }
      })
      app.init()
      console.log('Hyperspeed initialized')
    } catch (e) {
      console.error('Hyperspeed init failed:', e)
    }
  }).catch(e => {
    console.error('Hyperspeed import failed:', e)
  })
})

onUnmounted(() => {
  app?.dispose()
})
</script>

<style scoped>
.hyperspeed-container {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.hyperspeed-container :deep(canvas) {
  width: 100%;
  height: 100%;
}
</style>
