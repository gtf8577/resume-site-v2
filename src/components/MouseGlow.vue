<template>
  <!-- Large ambient glow — smooth lerped follow -->
  <div
    class="mouse-glow"
    :style="{
      transform: `translate(${glowX}px, ${glowY}px) scale(${isMoving ? 1.3 : 1})`,
      opacity: isVisible ? 1 : 0
    }"
  ></div>
  <!-- Small sharp dot — instant follow at raw position -->
  <div
    class="mouse-dot"
    :style="{
      transform: `translate(${targetX}px, ${targetY}px)`,
      opacity: isVisible ? 1 : 0
    }"
  ></div>
</template>

<script setup>
import { useMouseFollower } from '../composables/useMouseFollower.js'

const { targetX, targetY, glowX, glowY, isMoving, isVisible } = useMouseFollower()
</script>

<style scoped>
.mouse-glow {
  position: fixed;
  top: 0;
  left: 0;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 9998;
  margin-left: -250px;
  margin-top: -250px;
  background: radial-gradient(circle at center,
    rgba(10, 132, 255, 0.12) 0%,
    rgba(99, 102, 241, 0.06) 25%,
    rgba(139, 92, 246, 0.03) 50%,
    transparent 70%
  );
  transition: opacity 0.3s ease;
  will-change: transform;
}

.mouse-dot {
  position: fixed;
  top: 0;
  left: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 9999;
  margin-left: -4px;
  margin-top: -4px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 12px rgba(255,255,255,0.5), 0 0 30px rgba(10,132,255,0.5), 0 0 60px rgba(139,92,246,0.2);
  transition: opacity 0.15s ease;
  will-change: transform;
}
</style>
