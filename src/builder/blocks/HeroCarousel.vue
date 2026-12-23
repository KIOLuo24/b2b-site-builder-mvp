<template>
  <section class="b2b-hero" :style="alignStyle">
    <!-- 背景层：多帧 picture 双图，原生 Vue 状态控制切换，不引入任何 jQuery/Owl Carousel -->
    <div class="hero-media">
      <picture v-for="(slide, i) in slides" :key="'img-' + i" v-show="i === active">
        <source v-if="img(slide).mobile" media="(max-width: 768px)" :srcset="img(slide).mobile" />
        <img v-if="img(slide).pc" :src="img(slide).pc" :alt="slide.heading || ''" />
        <div v-else class="hero-placeholder"></div>
      </picture>
      <div class="hero-scrim"></div>
    </div>

    <!-- 文案层：动态 h1/h2/h3 与字号档位 -->
    <div class="b2b-container hero-inner">
      <div v-for="(slide, i) in slides" :key="'txt-' + i" v-show="i === active" class="hero-copy">
        <component :is="tag(slide)" :class="['hero-heading', size(slide)]">{{ slide.heading }}</component>
        <p v-if="slide.subtitle" class="hero-subtitle">{{ slide.subtitle }}</p>
        <a v-if="slide.ctaText" class="b2b-btn" :href="slide.ctaLink || '#contact'">{{ slide.ctaText }}</a>
      </div>
    </div>

    <!-- 原生 Vue 状态控制的指示器与左右切换 -->
    <div v-if="slides.length > 1" class="hero-dots">
      <button
        v-for="(slide, i) in slides"
        :key="'dot-' + i"
        type="button"
        :class="['hero-dot', { active: i === active }]"
        :aria-label="'第 ' + (i + 1) + ' 帧'"
        @click="goTo(i)"
      ></button>
    </div>
    <button v-if="slides.length > 1" class="hero-arrow prev" type="button" @click="prev">‹</button>
    <button v-if="slides.length > 1" class="hero-arrow next" type="button" @click="next">›</button>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { headingTag, fontSizeClass, resolveImage } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()

const slides = computed(() => Array.isArray(props.settings?.slides) ? props.settings.slides : [])
const active = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const tag = (s: any) => headingTag(s?.headingTag || 'h1')
const size = (s: any) => fontSizeClass(s?.headingSize || 'display')
const img = (s: any) => resolveImage(s?.imagePc, s?.imageMobile)

const alignStyle = computed(() => {
  const cur = slides.value[active.value] || {}
  const a = cur.align || 'left'
  return { textAlign: a as any }
})

function goTo(i: number) {
  if (!slides.value.length) return
  active.value = (i + slides.value.length) % slides.value.length
}
function prev() { goTo(active.value - 1) }
function next() { goTo(active.value + 1) }

function startAuto() {
  stopAuto()
  if (props.settings?.autoplay && slides.value.length > 1) {
    const sec = Number(props.settings?.interval) || 5
    timer = setInterval(() => next(), Math.max(1, sec) * 1000)
  }
}
function stopAuto() {
  if (timer) { clearInterval(timer); timer = null }
}

watch(() => [props.settings?.autoplay, props.settings?.interval, slides.value.length], startAuto)
onMounted(startAuto)
onUnmounted(stopAuto)
watch(active, () => { if (active.value >= slides.value.length) active.value = 0 })
</script>

<style scoped>
.b2b-hero { position: relative; min-height: 460px; display: flex; align-items: center; overflow: hidden; background: var(--color-primary); color: #fff; }
.hero-media { position: absolute; inset: 0; }
.hero-media picture { position: absolute; inset: 0; display: block; }
.hero-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hero-placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, var(--color-primary), var(--color-accent)); }
.hero-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(8,20,40,.72), rgba(8,20,40,.28)); }
.hero-inner { position: relative; z-index: 2; padding: 80px 24px; }
.hero-copy { max-width: 760px; }
.hero-heading { margin: 0 0 18px; line-height: 1.15; font-weight: 800; }
.hero-subtitle { margin: 0 0 28px; font-size: 1.15rem; line-height: 1.6; opacity: .95; }
.hero-dots { position: absolute; bottom: 22px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; z-index: 3; }
.hero-dot { width: 10px; height: 10px; border-radius: 50%; border: 0; background: rgba(255,255,255,.5); cursor: pointer; padding: 0; }
.hero-dot.active { background: #fff; width: 24px; border-radius: 5px; }
.hero-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 3; width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(0,0,0,.35); color: #fff; font-size: 26px; line-height: 1; cursor: pointer; }
.hero-arrow.prev { left: 16px; }
.hero-arrow.next { right: 16px; }
</style>
