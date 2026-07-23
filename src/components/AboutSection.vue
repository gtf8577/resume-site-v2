<template>
  <section id="about" class="section-block" ref="elRef">
    <div class="section-inner" :class="{ 'is-revealed': isRevealed }">
      <p class="section-label reveal" :class="{ 'is-revealed': isRevealed }">About</p>
      <p class="about-text reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.1s">
        {{ data.about.bio }}
      </p>
      <div class="about-grid reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.2s">
        <div v-for="d in data.about.details" :key="d.label" class="about-item">
          <span class="about-label">{{ d.label }}</span>
          <span class="about-value">{{ d.value }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useScrollReveal } from '../composables/useScrollReveal.js'
defineProps({ data: Object })
const { elRef, isRevealed } = useScrollReveal()
</script>

<style scoped>
.section-block {
  padding: 120px 24px;
  position: relative;
}
.section-inner { max-width: var(--max-width); margin: 0 auto; }

.about-text {
  font-size: clamp(18px, 2.5vw, 22px);
  font-weight: 400;
  line-height: 1.6;
  color: var(--text-secondary);
  letter-spacing: -0.01em;
  max-width: 720px;
  margin-bottom: 60px;
}

.about-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 2px;
}
.about-item {
  padding: 24px;
  background: var(--bg-elevated);
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: background 0.4s;
}
.about-item:hover { background: #1a1a1a; }
.about-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--text-tertiary);
}
.about-value {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  letter-spacing: -0.01em;
}

@media (max-width: 640px) {
  .section-block { padding: 80px 20px; }
  .about-grid { grid-template-columns: repeat(2, 1fr); }
  .about-item { padding: 18px; }
}
</style>
