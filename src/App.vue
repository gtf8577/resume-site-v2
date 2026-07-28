<template>
  <div class="app-root">
    <!-- Hyperspeed background -->
    <HyperspeedBackground />

    <!-- Custom cursor follower -->
    <MouseGlow />

    <!-- Top navigation -->
    <AppNav :scrolled="isScrolled" :items="navItems" @navigate="scrollTo" />

    <!-- Hero -->
    <HeroSection
      :data="data"
      :revealed="heroRevealed"
      :scrolled="isScrolled"
      @scroll-down="scrollTo('about')"
    />

    <div class="divider"></div>
    <AboutSection :data="data" />
    <div class="divider"></div>
    <SkillsSection :data="data" />
    <div class="divider"></div>
    <ExperienceSection :data="data" />
    <div class="divider"></div>
    <ProjectsSection :data="data" />
    <div class="divider"></div>
    <ContactFooter :data="data" />

    <!-- Back to top -->
    <transition name="fade-scale">
      <button v-show="showTopBtn" class="top-btn" @click="scrollToTop" aria-label="Back to top">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 15l-6-6-6 6"/></svg>
      </button>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import data from './data/resume.json'
import MouseGlow from './components/MouseGlow.vue'
import HyperspeedBackground from './components/HyperspeedBackground.vue'
import AppNav from './components/AppNav.vue'
import HeroSection from './components/HeroSection.vue'
import AboutSection from './components/AboutSection.vue'
import SkillsSection from './components/SkillsSection.vue'
import ExperienceSection from './components/ExperienceSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import ContactFooter from './components/ContactFooter.vue'

const navItems = [
  { id: 'about', label: '关于' },
  { id: 'skills', label: '技能' },
  { id: 'experience', label: '经历' },
  { id: 'projects', label: '项目' },
]

const heroRevealed = ref(false)
const isScrolled = ref(false)
const showTopBtn = ref(false)

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onScroll() {
  const y = window.scrollY
  isScrolled.value = y > 80
  showTopBtn.value = y > 600
}

onMounted(() => {
  // Hero reveals immediately on mount with a tiny delay for the animation
  requestAnimationFrame(() => {
    heroRevealed.value = true
  })
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<style scoped>
.app-root {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}

/* Back to top button */
.top-btn {
  position: fixed;
  bottom: 32px;
  right: 32px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: rgba(0,0,0,0.7);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  cursor: none;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.top-btn:hover {
  border-color: var(--border-hover);
  background: rgba(30,30,30,0.8);
  transform: translateY(-3px);
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: opacity 0.4s, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.9);
}
</style>
