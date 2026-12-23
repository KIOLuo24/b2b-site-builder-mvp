<template>
  <section class="b2b-section about" :class="'pos-' + (settings?.imagePosition || 'left')">
    <div class="b2b-container about-inner">
      <div class="about-media">
        <picture>
          <source v-if="im.mobile" media="(max-width: 768px)" :srcset="im.mobile" />
          <img v-if="im.pc" :src="im.pc" :alt="settings?.title || ''" />
          <div v-else class="about-placeholder">About Image</div>
        </picture>
      </div>
      <div class="about-copy">
        <component :is="tag" :class="['about-title', size]">{{ settings?.title }}</component>
        <p class="about-body">{{ settings?.body }}</p>
        <ul v-if="bullets.length" class="about-bullets">
          <li v-for="(b, i) in bullets" :key="i">{{ b }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { headingTag, fontSizeClass, resolveImage } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const tag = computed(() => headingTag(props.settings?.headingTag || 'h2'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'lg'))
const bullets = computed(() => Array.isArray(props.settings?.bullets) ? props.settings.bullets : [])
const im = computed(() => resolveImage(props.settings?.imagePc, props.settings?.imageMobile))
</script>

<style scoped>
.about { background: var(--color-surface); }
.about-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
.about.pos-right .about-media { order: 2; }
.about-media picture, .about-media img, .about-placeholder { display: block; width: 100%; border-radius: var(--radius); }
.about-media img { object-fit: cover; }
.about-placeholder { aspect-ratio: 4 / 3; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--color-primary), var(--color-accent)); color: #fff; font-weight: 700; }
.about-title { margin: 0 0 18px; color: var(--color-text); font-weight: 800; }
.about-body { line-height: 1.7; color: var(--color-muted); }
.about-bullets { margin: 18px 0 0; padding-left: 20px; color: var(--color-text); line-height: 1.9; }
@media (max-width: 768px) {
  .about-inner { grid-template-columns: 1fr; gap: 28px; }
  .about.pos-right .about-media { order: 0; }
}
</style>
