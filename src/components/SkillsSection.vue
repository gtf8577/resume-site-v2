<template>
  <section id="skills" class="section-block" ref="elRef">
    <div class="section-inner">
      <p class="section-label reveal" :class="{ 'is-revealed': isRevealed }">Skills</p>
      <h2 class="section-heading reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.1s">
        专业技能<span class="heading-dot">.</span>
      </h2>

      <div class="skills-layout reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.2s">
        <div v-for="group in data.skills" :key="group.category" class="skill-group">
          <h3 class="skill-category">{{ group.category }}</h3>
          <div class="skill-list">
            <div v-for="item in group.items" :key="item.name" class="skill-row">
              <div class="skill-info">
                <span class="skill-name">{{ item.name }}</span>
                <span class="skill-desc">{{ item.desc }}</span>
              </div>
              <div class="skill-track">
                <div class="skill-fill" :style="{ width: isRevealed ? item.level + '%' : '0%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useScrollReveal } from '../composables/useScrollReveal.js'
defineProps({ data: Object })
const { elRef, isRevealed } = useScrollReveal({ threshold: 0.1 })
</script>

<style scoped>
.section-block { padding: 120px 24px; }
.section-inner { max-width: var(--max-width); margin: 0 auto; }
.heading-dot { color: var(--accent); }

.skills-layout {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 60px 40px;
}

.skill-category {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.01em;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.skill-list { display: flex; flex-direction: column; gap: 20px; }

.skill-info {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 8px;
}
.skill-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.skill-desc {
  font-size: 12px;
  color: var(--text-tertiary);
  letter-spacing: -0.01em;
}

.skill-track {
  height: 3px;
  border-radius: 2px;
  background: rgba(255,255,255,0.06);
  overflow: hidden;
}
.skill-fill {
  height: 100%;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--accent), var(--accent-light));
  transition: width 1.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (max-width: 640px) {
  .section-block { padding: 80px 20px; }
  .skills-layout { grid-template-columns: 1fr; gap: 40px; }
}
</style>
