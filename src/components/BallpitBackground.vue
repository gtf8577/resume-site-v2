<template>
  <div ref="containerRef" class="ballpit-container">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { createBallpit } from '../composables/useBallpit.js'

const containerRef = ref(null)
const canvasRef = ref(null)

let instance = null

onMounted(() => {
  if (!canvasRef.value) return

  // Lazy-load ballpit to avoid blocking page render
  import('../composables/useBallpit.js').then(({ createBallpit }) => {
    try {
      instance = createBallpit(canvasRef.value, {
        count: 40,
        gravity: 0.02,
        friction: 0.999,
        wallBounce: 0.5,
        followCursor: false,
        colors: [0x14141f, 0x161625, 0x13181f, 0x18182a, 0x14161f, 0x171725],
        ambientColor: 0x1a1a2e,
        ambientIntensity: 0.2,
        lightIntensity: 15,
        minSize: 0.3,
        maxSize: 0.55,
        size0: 0,
        maxVelocity: 0.05,
        maxX: 4.5,
        maxY: 4.5,
        maxZ: 2
      })
      console.log('Ballpit initialized successfully')
    } catch (e) {
      console.error('BallpitBackground init failed:', e)
    }
  }).catch(e => {
    console.error('BallpitBackground import failed:', e)
  })
})

onUnmounted(() => {
  instance?.dispose()
})
</script>

<style scoped>
.ballpit-container {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: auto;
}

.ballpit-container canvas {
  width: 100%;
  height: 100%;
}
</style>
