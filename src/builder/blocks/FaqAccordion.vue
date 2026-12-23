<template>
  <section class="b2b-section faq">
    <div class="b2b-container faq-inner">
      <component :is="tag" :class="['faq-title', size]">{{ settings?.title }}</component>
      <div class="faq-list">
        <div v-for="(item, i) in items" :key="i" class="faq-item">
          <button type="button" class="faq-q" :aria-expanded="open === i" @click="toggle(i)">
            <span>{{ item.q }}</span>
            <span class="faq-icon">{{ open === i ? '−' : '+' }}</span>
          </button>
          <div v-show="open === i" class="faq-a">{{ item.a }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { headingTag, fontSizeClass } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const items = computed(() => Array.isArray(props.settings?.items) ? props.settings.items : [])
const tag = computed(() => headingTag(props.settings?.headingTag || 'h2'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'lg'))
// 原生 Vue 状态控制展开/收起，无第三方 DOM 插件
const open = ref<number | null>(0)
watch(items, () => { open.value = items.value.length ? 0 : null })
function toggle(i: number) { open.value = open.value === i ? null : i }
</script>

<style scoped>
.faq { background: var(--color-bg); }
.faq-inner { max-width: 860px; }
.faq-title { margin: 0 0 30px; color: var(--color-text); font-weight: 800; text-align: center; }
.faq-list { display: flex; flex-direction: column; gap: 10px; }
.faq-item { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; overflow: hidden; }
.faq-q { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px 20px; background: transparent; border: 0; text-align: left; font-size: 1rem; font-weight: 600; color: var(--color-text); cursor: pointer; }
.faq-icon { font-size: 1.3rem; color: var(--color-primary); line-height: 1; }
.faq-a { padding: 0 20px 18px; color: var(--color-muted); line-height: 1.7; font-size: .94rem; }
</style>
