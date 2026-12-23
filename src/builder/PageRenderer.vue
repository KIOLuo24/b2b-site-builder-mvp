<template>
  <div class="page-renderer" :data-theme="theme">
    <SiteHeader v-if="showHeader" :global="g" :preview="preview" @navigate="(k) => emit('navigate', k)" />
    <template v-for="block in visibleBlocks" :key="block.id || block.type">
      <component
        v-if="isKnown(block.type)"
        :is="blockMap[block.type]"
        :settings="block.settings || {}"
      />
      <section v-else class="unknown-block">
        <div class="b2b-container">
          <strong>未知模块：{{ block.type }}</strong>
          <span>该模块未在当前 Schema 注册，已安全跳过（不会导致页面白屏）。</span>
        </div>
      </section>
    </template>
    <div v-if="!visibleBlocks.length" class="unknown-block">
      <div class="b2b-container">当前页面没有可显示的模块。</div>
    </div>
    <SiteFooter v-if="showFooter" :global="g" :preview="preview" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SiteHeader from './SiteHeader.vue'
import SiteFooter from './SiteFooter.vue'
import HeroCarousel from './blocks/HeroCarousel.vue'
import FactsGrid from './blocks/FactsGrid.vue'
import AboutSplit from './blocks/AboutSplit.vue'
import ServicesGrid from './blocks/ServicesGrid.vue'
import CtaForm from './blocks/CtaForm.vue'
import ProcessSteps from './blocks/ProcessSteps.vue'
import FaqAccordion from './blocks/FaqAccordion.vue'
import Testimonials from './blocks/Testimonials.vue'
import LogoStrip from './blocks/LogoStrip.vue'
import type { PageData } from '../api/builder'

const props = defineProps<{ page: PageData | null; preview?: boolean }>()
const emit = defineEmits<{ (e: 'navigate', pageKey: string): void }>()

const blockMap: Record<string, any> = {
  heroCarousel: HeroCarousel,
  factsGrid: FactsGrid,
  aboutSplit: AboutSplit,
  servicesGrid: ServicesGrid,
  ctaForm: CtaForm,
  processSteps: ProcessSteps,
  faqAccordion: FaqAccordion,
  testimonials: Testimonials,
  logoStrip: LogoStrip,
}
const isKnown = (type: string) => !!blockMap[type]
const g = computed(() => props.page?.global || {})
const theme = computed(() => g.value.theme || 'ocean')
const showHeader = computed(() => g.value.showHeader !== false)
const showFooter = computed(() => g.value.showFooter !== false)
const visibleBlocks = computed(() =>
  (props.page?.blocks || []).filter((b) => b && b.visible !== false)
)
</script>

<style scoped>
.page-renderer { background: var(--color-bg); color: var(--color-text); min-height: 100%; display: flex; flex-direction: column; }
.unknown-block { padding: 32px 0; background: #fff7ed; border-top: 1px dashed #fb923c; border-bottom: 1px dashed #fb923c; color: #9a3412; }
.unknown-block .b2b-container { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
.unknown-block span { font-size: .9rem; }
</style>
