<template>
  <section class="b2b-section process">
    <div class="b2b-container">
      <component :is="tag" :class="['process-title', size]">{{ settings?.title }}</component>
      <div class="steps">
        <div v-for="(step, i) in steps" :key="i" class="step">
          <div class="step-num">{{ i + 1 }}</div>
          <h3 class="step-name">{{ step.title }}</h3>
          <p class="step-desc">{{ step.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { headingTag, fontSizeClass } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const steps = computed(() => Array.isArray(props.settings?.steps) ? props.settings.steps : [])
const tag = computed(() => headingTag(props.settings?.headingTag || 'h2'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'lg'))
</script>

<style scoped>
.process { background: var(--color-surface); }
.process-title { margin: 0 0 40px; color: var(--color-text); font-weight: 800; text-align: center; }
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px; position: relative; }
.step { position: relative; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 24px 20px; text-align: center; }
.step-num { width: 44px; height: 44px; margin: 0 auto 14px; border-radius: 50%; background: var(--color-primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; font-weight: 800; }
.step-name { margin: 0 0 8px; font-size: 1.1rem; color: var(--color-text); }
.step-desc { margin: 0; color: var(--color-muted); font-size: .9rem; line-height: 1.6; }
</style>
