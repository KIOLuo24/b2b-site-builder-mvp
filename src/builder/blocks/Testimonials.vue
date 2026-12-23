<template>
  <section class="b2b-section testimonials">
    <div class="b2b-container">
      <component :is="tag" :class="['testi-title', size]">{{ settings?.title }}</component>
      <div class="testi-grid">
        <article v-for="(item, i) in items" :key="i" class="testi-card">
          <div class="testi-stars" aria-hidden="true">★★★★★</div>
          <p class="testi-quote">"{{ item.quote }}"</p>
          <div class="testi-meta">
            <strong>{{ item.author }}</strong>
            <span v-if="item.company">{{ item.company }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { headingTag, fontSizeClass } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const items = computed(() => Array.isArray(props.settings?.items) ? props.settings.items : [])
const tag = computed(() => headingTag(props.settings?.headingTag || 'h2'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'lg'))
</script>

<style scoped>
.testimonials { background: var(--color-surface); }
.testi-title { margin: 0 0 36px; color: var(--color-text); font-weight: 800; text-align: center; }
.testi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }
.testi-card { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 22px; display: flex; flex-direction: column; gap: 12px; }
.testi-stars { color: var(--color-accent); letter-spacing: 2px; }
.testi-quote { margin: 0; color: var(--color-text); line-height: 1.7; flex: 1; font-size: .95rem; }
.testi-meta { display: flex; flex-direction: column; gap: 2px; font-size: .86rem; }
.testi-meta strong { color: var(--color-text); }
.testi-meta span { color: var(--color-muted); }
</style>
