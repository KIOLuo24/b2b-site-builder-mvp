<template>
  <section class="b2b-section services">
    <div class="b2b-container">
      <component :is="tag" :class="['services-title', size]">{{ settings?.title }}</component>
      <div class="services-grid">
        <article v-for="(item, i) in items" :key="i" class="service-card">
          <picture>
            <source v-if="im(item).mobile" media="(max-width: 768px)" :srcset="im(item).mobile" />
            <img v-if="im(item).pc" :src="im(item).pc" :alt="item.title || ''" />
            <div v-else class="service-placeholder"></div>
          </picture>
          <div class="service-body">
            <h3 class="service-name">{{ item.title }}</h3>
            <p class="service-desc">{{ item.desc }}</p>
            <a v-if="item.buttonText" class="b2b-btn" :href="item.buttonLink || '#contact'">{{ item.buttonText }}</a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { headingTag, fontSizeClass, resolveImage } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const items = computed(() => Array.isArray(props.settings?.items) ? props.settings.items : [])
const tag = computed(() => headingTag(props.settings?.headingTag || 'h2'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'lg'))
const im = (item: any) => resolveImage(item?.imagePc, item?.imageMobile)
</script>

<style scoped>
.services { background: var(--color-bg); }
.services-title { margin: 0 0 36px; color: var(--color-text); font-weight: 800; text-align: center; }
.services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
.service-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); overflow: hidden; display: flex; flex-direction: column; }
.service-card picture, .service-card img, .service-placeholder { display: block; width: 100%; }
.service-card img { aspect-ratio: 16 / 10; object-fit: cover; }
.service-placeholder { aspect-ratio: 16 / 10; background: linear-gradient(135deg, var(--color-primary), var(--color-accent)); }
.service-body { padding: 22px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
.service-name { margin: 0; font-size: 1.25rem; color: var(--color-text); }
.service-desc { margin: 0; color: var(--color-muted); line-height: 1.6; flex: 1; }
.service-body .b2b-btn { align-self: flex-start; }
</style>
