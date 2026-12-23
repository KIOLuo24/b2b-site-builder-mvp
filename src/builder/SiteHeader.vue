<template>
  <header class="site-header">
    <div class="b2b-container sh-inner">
      <a class="sh-brand" href="#">
        <picture>
          <source v-if="im.mobile" media="(max-width: 768px)" :srcset="im.mobile" />
          <img v-if="im.pc" :src="im.pc" :alt="g.brand || 'Brand'" />
        </picture>
        <span v-if="!im.pc" class="sh-brand-text">{{ g.brand || 'B2B Store' }}</span>
      </a>

      <nav class="sh-nav" :class="{ open: menuOpen }">
        <a v-for="(link, i) in navLinks" :key="i" :href="hrefOf(link.link)" @click="onClickLink(link.link, $event)">
          {{ link.text }}
        </a>
        <a v-if="g.headerCtaText" class="b2b-btn sh-cta" :href="hrefOf(g.headerCtaLink)" @click="onClickLink(g.headerCtaLink, $event)">
          {{ g.headerCtaText }}
        </a>
      </nav>

      <!-- 移动端汉堡菜单：原生 Vue 状态控制，无第三方插件 -->
      <button class="sh-toggle" type="button" :aria-expanded="menuOpen" aria-label="菜单" @click="menuOpen = !menuOpen">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { resolveImage } from './helpers'

const props = defineProps<{ global: Record<string, any>; preview?: boolean }>()
const emit = defineEmits<{ (e: 'navigate', pageKey: string): void }>()
const g = computed(() => props.global || {})
const navLinks = computed(() => Array.isArray(g.value.navLinks) ? g.value.navLinks : [])
const im = computed(() => resolveImage(g.value.logoPc, g.value.logoMobile))
const menuOpen = ref(false)
watch(() => g.value.brand, () => { menuOpen.value = false })

/** 链接解析：页面 key → #/site/<key>；#锚点 / http 外链保持原样 */
function isPageKey(link?: string): boolean {
  if (!link) return false
  return !link.startsWith('#') && !/^https?:\/\//i.test(link)
}
function hrefOf(link?: string): string {
  if (!link) return '#'
  if (isPageKey(link)) return props.preview ? '#' : `#/site/${link}`
  return link
}
function onClickLink(link: string | undefined, e: Event) {
  menuOpen.value = false
  if (isPageKey(link) && link) {
    e.preventDefault()
    emit('navigate', link)
  }
}
</script>

<style scoped>
.site-header { position: sticky; top: 0; z-index: 50; background: var(--color-surface); border-bottom: 1px solid var(--color-border); box-shadow: 0 1px 6px rgba(0,0,0,.04); }
.sh-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 68px; }
.sh-brand { display: flex; align-items: center; text-decoration: none; }
.sh-brand img { max-height: 40px; max-width: 180px; object-fit: contain; }
.sh-brand-text { font-size: 1.2rem; font-weight: 800; color: var(--color-primary); }
.sh-nav { display: flex; align-items: center; gap: 24px; }
.sh-nav > a:not(.b2b-btn) { color: var(--color-text); text-decoration: none; font-size: .94rem; font-weight: 500; }
.sh-nav > a:not(.b2b-btn):hover { color: var(--color-primary); }
.sh-cta { padding: 9px 18px; font-size: .88rem; }
.sh-toggle { display: none; flex-direction: column; gap: 5px; background: none; border: 0; cursor: pointer; padding: 6px; }
.sh-toggle span { display: block; width: 22px; height: 2px; background: var(--color-text); }
@media (max-width: 768px) {
  .sh-toggle { display: flex; }
  .sh-nav { display: none; position: absolute; left: 0; right: 0; top: 100%; flex-direction: column; align-items: stretch; gap: 0; background: var(--color-surface); border-bottom: 1px solid var(--color-border); padding: 8px 24px 16px; }
  .sh-nav.open { display: flex; }
  .sh-nav > a { padding: 10px 0; }
  .sh-cta { margin-top: 8px; text-align: center; }
}
</style>
