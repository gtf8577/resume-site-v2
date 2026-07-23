import { ref, onMounted, onUnmounted } from 'vue'

export function useMouseFollower() {
  const targetX = ref(-100)
  const targetY = ref(-100)
  const glowX = ref(-100)
  const glowY = ref(-100)
  const isMoving = ref(false)
  const isVisible = ref(false)

  let moveTimer = null
  let rafId = null

  function onMouseMove(e) {
    targetX.value = e.clientX
    targetY.value = e.clientY
    isMoving.value = true
    isVisible.value = true
    clearTimeout(moveTimer)
    moveTimer = setTimeout(() => { isMoving.value = false }, 200)
  }

  function onMouseLeave() {
    isVisible.value = false
  }

  function onMouseEnter() {
    isVisible.value = true
  }

  function lerp() {
    // 0.18 = tight follow with subtle trailing smoothness
    const factor = 0.18
    glowX.value += (targetX.value - glowX.value) * factor
    glowY.value += (targetY.value - glowY.value) * factor
    rafId = requestAnimationFrame(lerp)
  }

  onMounted(() => {
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mouseenter', onMouseEnter)
    rafId = requestAnimationFrame(lerp)
  })

  onUnmounted(() => {
    window.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseleave', onMouseLeave)
    document.removeEventListener('mouseenter', onMouseEnter)
    cancelAnimationFrame(rafId)
    clearTimeout(moveTimer)
  })

  return { targetX, targetY, glowX, glowY, isMoving, isVisible }
}
