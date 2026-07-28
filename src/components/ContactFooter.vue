<template>
  <footer class="footer" ref="elRef">
    <div class="footer-inner">
      <p class="section-label reveal" :class="{ 'is-revealed': isRevealed }">Contact</p>
      <h2 class="footer-cta reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.1s">
        {{ data.contact.cta }}<span class="heading-dot">.</span>
      </h2>

      <div class="footer-links reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.2s">
        <a :href="'tel:' + data.contact.phone" class="contact-link">
          <span class="contact-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
          </span>
          <span class="contact-text">{{ data.contact.phone }}</span>
        </a>
        <a :href="'mailto:' + data.contact.email" class="contact-link">
          <span class="contact-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 4L12 13 2 4"/></svg>
          </span>
          <span class="contact-text">{{ data.contact.email }}</span>
        </a>
      </div>

      <div class="footer-btn reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.35s">
        <SpecularButton
          size="lg"
          radius="18"
          tint="#6366f1"
          tintOpacity="0.06"
          textColor="#f0f0fa"
          lineColor="#6366f1"
          baseColor="#3b3b5c"
          :intensity="1.2"
          :shineSize="12"
          :shineFade="35"
          :thickness="1.2"
          :speed="0.3"
          :followMouse="true"
          :proximity="300"
          @click="sendEmail"
        >
          发送邮件
        </SpecularButton>
      </div>

      <p class="footer-copy reveal" :class="{ 'is-revealed': isRevealed }" style="transition-delay: 0.3s">
        © {{ year }} 高腾飞 · Designed with precision
      </p>
    </div>
  </footer>
</template>

<script setup>
import { useScrollReveal } from '../composables/useScrollReveal.js'
import SpecularButton from './SpecularButton.vue'

const props = defineProps({ data: Object })
const { elRef, isRevealed } = useScrollReveal()
const year = new Date().getFullYear()

function sendEmail() {
  window.location.href = `mailto:${props.data.contact.email}`
}
</script>

<style scoped>
.footer { padding: 120px 24px 60px; text-align: center; }
.footer-inner { max-width: var(--max-width); margin: 0 auto; }
.heading-dot { color: var(--accent); }

.footer-cta {
  font-size: clamp(36px, 5vw, 56px);
  font-weight: 700;
  letter-spacing: -0.03em;
  margin-bottom: 48px;
}

.footer-links {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 60px;
}

.contact-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 18px 28px;
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  cursor: none;
}
.contact-link:hover {
  border-color: var(--border-hover);
  background: #111;
  transform: translateY(-3px);
}
.contact-icon { opacity: 0.6; transition: opacity 0.3s; }
.contact-link:hover .contact-icon { opacity: 1; color: var(--accent-light); }
.contact-text {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.01em;
}

.footer-btn {
  margin-bottom: 60px;
}

.footer-copy {
  font-size: 13px;
  color: var(--text-tertiary);
}

@media (max-width: 640px) {
  .footer { padding: 80px 20px 40px; }
  .footer-links { flex-direction: column; align-items: center; }
}
</style>
