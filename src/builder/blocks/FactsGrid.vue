<template>
  <section class="b2b-section facts">
    <div class="b2b-container">
      <component :is="tag" :class="['facts-title', size]">{{ settings?.title }}</component>
      <div class="facts-grid">
        <div v-for="(item, i) in items" :key="i" class="fact-card">
          <div class="fact-value">{{ item.value }}</div>
          <div class="fact-label">{{ item.label }}</div>
        </div>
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
.facts { background: var(--color-bg); }
.facts-title { margin: 0 0 36px; color: var(--color-text); font-weight: 800; text-align: center; }
.facts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; }
.fact-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 28px 20px; text-align: center; }
.fact-value { font-size: 2.1rem; font-weight: 800; color: var(--color-primary); }
.fact-label { margin-top: 8px; color: var(--color-muted); font-size: .95rem; }
</style>
