<template>
  <section class="hero">
    <div class="hero-content stagger" :class="{ 'is-revealed': revealed }">
      <p class="hero-greeting reveal" :class="{ 'is-revealed': revealed }" style="transition-delay: 0.1s">
        {{ data.hero.greeting }}
      </p>
      <h1 class="hero-name reveal" :class="{ 'is-revealed': revealed }" style="transition-delay: 0.25s">
        {{ data.hero.name }}<span class="hero-dot">.</span>
      </h1>
      <p class="hero-title reveal" :class="{ 'is-revealed': revealed }" style="transition-delay: 0.4s">
        {{ data.hero.title }}
      </p>
      <p class="hero-sub reveal" :class="{ 'is-revealed': revealed }" style="transition-delay: 0.55s">
        {{ data.hero.subtitle }}
      </p>
      <div class="hero-tags reveal" :class="{ 'is-revealed': revealed }" style="transition-delay: 0.7s">
        <span v-for="tag in data.hero.tags" :key="tag" class="hero-tag">{{ tag }}</span>
      </div>
      <div class="hero-cta reveal" :class="{ 'is-revealed': revealed }" style="transition-delay: 0.85s">
        <SpecularButton
          size="lg"
          radius="18"
          tint="#0a84ff"
          tintOpacity="0.08"
          textColor="#f0f0fa"
          lineColor="#0a84ff"
          baseColor="#334466"
          :intensity="1.2"
          :shineSize="12"
          :shineFade="35"
          :thickness="1.2"
          :speed="0.3"
          :followMouse="true"
          :proximity="300"
          @click="$emit('scroll-down')"
        >
          了解更多
        </SpecularButton>
      </div>
    </div>

    <!-- Scroll indicator -->
    <div class="scroll-indicator" :class="{ hidden: scrolled }" @click="$emit('scroll-down')">
      <div class="scroll-line"></div>
    </div>
  </section>
</template>

<script setup>
import SpecularButton from './SpecularButton.vue'

defineProps({ data: Object, revealed: Boolean, scrolled: Boolean })
defineEmits(['scroll-down'])
</script>

<style scoped>
.hero {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 24px;
  position: relative;
}

.hero-content { max-width: 700px; }

.hero-greeting {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-tertiary);
  letter-spacing: 0.1em;
  margin-bottom: 16px;
}

.hero-name {
  font-size: clamp(56px, 10vw, 96px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  margin-bottom: 16px;
  color: var(--text-primary);
}
.hero-dot { color: var(--accent); }

.hero-title {
  font-size: clamp(20px, 3vw, 28px);
  font-weight: 500;
  color: var(--text-secondary);
  letter-spacing: -0.02em;
  margin-bottom: 10px;
}

.hero-sub {
  font-size: 15px;
  color: var(--text-tertiary);
  letter-spacing: -0.01em;
  margin-bottom: 40px;
  line-height: 1.6;
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}
.hero-tag {
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.06);
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.hero-tag:hover {
  background: rgba(255,255,255,0.08);
  border-color: rgba(255,255,255,0.15);
  color: var(--text-primary);
  transform: translateY(-2px);
}

.hero-cta {
  margin-top: 48px;
}

/* Scroll indicator */
.scroll-indicator {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  cursor: none;
  transition: opacity 0.5s;
}
.scroll-indicator.hidden { opacity: 0; pointer-events: none; }
.scroll-line {
  width: 1px;
  height: 48px;
  background: linear-gradient(to bottom, rgba(255,255,255,0.3), transparent);
  animation: scrollPulse 2s ease-in-out infinite;
}
@keyframes scrollPulse {
  0%, 100% { opacity: 0.3; transform: scaleY(0.8); transform-origin: top; }
  50% { opacity: 1; transform: scaleY(1); transform-origin: top; }
}

@media (max-width: 640px) {
  .hero { padding: 0 20px; }
  .hero-greeting { font-size: 14px; }
}
</style>
