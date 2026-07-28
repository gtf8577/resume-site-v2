<template>
  <section id="experience" class="section-block" ref="elRef">
    <div class="section-inner">
      <p class="section-label reveal" :class="{ 'is-revealed': isRevealed }">Experience</p>
      <h2 class="section-heading reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.1s">
        工作经历<span class="heading-dot">.</span>
      </h2>

      <div class="exp-list reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.2s">
        <div v-for="(exp, idx) in data.experience" :key="idx" class="exp-item">
          <div class="exp-bar" :class="{ 'is-revealed': isRevealed }" :style="{ transitionDelay: (0.3 + idx * 0.12) + 's' }"></div>
          <div class="exp-content">
            <span class="exp-period">{{ exp.period }}</span>
            <BorderGlow
              :borderRadius="20"
              backgroundColor="rgba(11,11,24,0.95)"
              glowColor="225 60 55"
              :glowRadius="24"
              :glowIntensity="0.7"
              :coneSpread="22"
              :edgeSensitivity="30"
              :colors="['#0a84ff', '#6366f1', '#8b5cf6']"
              :fillOpacity="0.25"
            >
              <div class="exp-main">
                <h3 class="exp-role">{{ exp.role }}</h3>
                <p class="exp-company">{{ exp.company }}</p>
                <p class="exp-desc">{{ exp.desc }}</p>
              </div>
            </BorderGlow>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useScrollReveal } from '../composables/useScrollReveal.js'
import BorderGlow from './BorderGlow.vue'

defineProps({ data: Object })
const { elRef, isRevealed } = useScrollReveal()
</script>

<style scoped>
.section-block { padding: 120px 24px; }
.section-inner { max-width: var(--max-width); margin: 0 auto; }
.heading-dot { color: var(--accent); }

.exp-list { display: flex; flex-direction: column; }

.exp-item { display: flex; gap: 0; }

.exp-bar {
  width: 2px;
  flex-shrink: 0;
  background: linear-gradient(to bottom, var(--accent), rgba(255,255,255,0.06));
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 1s cubic-bezier(0.16, 1, 0.3, 1);
}
.exp-bar.is-revealed { transform: scaleY(1); }

.exp-content {
  padding: 0 0 48px 32px;
  flex: 1;
}

.exp-period {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--accent-light);
  margin-bottom: 10px;
  display: block;
}

.exp-main {
  padding: 32px;
}

.exp-role {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: 4px;
}
.exp-company {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 12px;
}
.exp-desc {
  font-size: 14px;
  color: var(--text-tertiary);
  line-height: 1.7;
}

.exp-item:last-child .exp-content { padding-bottom: 0; }
.exp-item:last-child .exp-bar { background: linear-gradient(to bottom, var(--accent), transparent); }

@media (max-width: 640px) {
  .section-block { padding: 80px 20px; }
  .exp-content { padding-left: 20px; padding-bottom: 36px; }
  .exp-main { padding: 24px; }
  .exp-role { font-size: 17px; }
}
</style>
