<template>
  <header class="app-nav" :class="{ 'nav-scrolled': scrolled }">
    <span class="nav-brand">GTF</span>
    <nav class="nav-links">
      <button v-for="item in items" :key="item.id" class="nav-link" @click="emit('navigate', item.id)">
        {{ item.label }}
      </button>
    </nav>
  </header>
</template>

<script setup>
defineProps({ scrolled: Boolean, items: Array })
const emit = defineEmits(['navigate'])
</script>

<style scoped>
.app-nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 100;
  padding: 20px 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  mix-blend-mode: difference;
}
.app-nav.nav-scrolled {
  background: rgba(0,0,0,0.8);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid rgba(255,255,255,0.06);
  padding: 12px 40px;
  mix-blend-mode: normal;
}
.nav-brand {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-primary);
}
.nav-links { display: flex; gap: 4px; }
.nav-link {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s;
  cursor: none;
  letter-spacing: -0.01em;
}
.nav-link:hover {
  color: var(--text-primary);
  background: rgba(255,255,255,0.06);
}

@media (max-width: 640px) {
  .app-nav { padding: 16px 20px; }
  .nav-links { display: none; }
}
</style>
