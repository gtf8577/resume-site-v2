<template>
  <section id="projects" class="section-block" ref="elRef">
    <div class="section-inner">
      <p class="section-label reveal" :class="{ 'is-revealed': isRevealed }">Projects</p>
      <h2 class="section-heading reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.1s">
        项目经验<span class="heading-dot">.</span>
      </h2>

      <!-- Project cards -->
      <div class="proj-grid">
        <div
          v-for="(proj, idx) in data.projects"
          :key="idx"
          class="proj-card-wrapper reveal"
          :class="{ 'is-revealed': isRevealed }"
          :style="{ transitionDelay: (0.2 + idx * 0.12) + 's' }"
        >
          <BorderGlow
            :borderRadius="28"
            backgroundColor="rgba(11,11,24,0.95)"
            glowColor="225 60 55"
            :glowRadius="30"
            :glowIntensity="0.8"
            :coneSpread="20"
            :edgeSensitivity="25"
            :colors="['#0a84ff', '#6366f1', '#8b5cf6']"
            :fillOpacity="0.3"
          >
            <div class="proj-card">
              <!-- Header -->
              <div class="proj-header">
                <h3 class="proj-name">{{ proj.name }}</h3>
                <div class="proj-meta">
                  <span class="proj-role">{{ proj.role }}</span>
                  <span class="proj-sep">·</span>
                  <span class="proj-period">{{ proj.period }}</span>
                </div>
              </div>

              <!-- Stats -->
              <div class="proj-stats">
                <div v-for="stat in proj.stats" :key="stat.label" class="proj-stat">
                  <span class="stat-value">{{ stat.value }}</span>
                  <span class="stat-label">{{ stat.label }}</span>
                </div>
              </div>

              <!-- Highlights -->
              <ul class="proj-highlights">
                <li v-for="(h, hi) in proj.highlights" :key="hi">{{ h }}</li>
              </ul>

              <!-- Tags -->
              <div class="proj-tags">
                <span v-for="tag in proj.tags" :key="tag" class="proj-tag">{{ tag }}</span>
              </div>
            </div>
          </BorderGlow>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useScrollReveal } from '../composables/useScrollReveal.js'
import BorderGlow from './BorderGlow.vue'

defineProps({ data: Object })
const { elRef, isRevealed } = useScrollReveal({ threshold: 0.05 })
</script>

<style scoped>
.section-block { padding: 120px 24px; }
.section-inner { max-width: var(--max-width); margin: 0 auto; }
.heading-dot { color: var(--accent); }

.proj-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.proj-card-wrapper {
  width: 100%;
}

.proj-card {
  padding: 40px;
}

/* Header */
.proj-header { margin-bottom: 32px; }
.proj-name {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: 8px;
}
.proj-meta { display: flex; gap: 8px; align-items: center; }
.proj-role { font-size: 14px; font-weight: 500; color: var(--accent-light); }
.proj-sep { color: var(--text-tertiary); }
.proj-period { font-size: 13px; color: var(--text-tertiary); }

/* Stats */
.proj-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2px;
  margin-bottom: 32px;
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.proj-stat {
  background: rgba(255,255,255,0.03);
  padding: 20px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: background 0.3s;
}
.proj-stat:hover { background: rgba(255,255,255,0.06); }
.stat-value {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-primary);
}
.stat-label {
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-tertiary);
}

/* Highlights */
.proj-highlights {
  list-style: none;
  margin-bottom: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.proj-highlights li {
  position: relative;
  padding-left: 18px;
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.65;
}
.proj-highlights li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

/* Tags */
.proj-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.proj-tag {
  font-size: 11px;
  font-family: 'SF Mono', 'Menlo', 'Consolas', monospace;
  padding: 5px 10px;
  border-radius: 5px;
  background: rgba(255,255,255,0.04);
  color: var(--text-tertiary);
  letter-spacing: 0.02em;
  transition: all 0.3s;
}
.proj-tag:hover { background: rgba(0,113,227,0.12); color: var(--accent-light); }

@media (max-width: 640px) {
  .section-block { padding: 80px 20px; }
  .proj-card { padding: 28px 24px; }
  .proj-stats { grid-template-columns: repeat(2, 1fr); }
  .proj-name { font-size: 21px; }
  .stat-value { font-size: 20px; }
}
</style>
