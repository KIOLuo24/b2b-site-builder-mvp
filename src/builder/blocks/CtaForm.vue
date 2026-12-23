<template>
  <section class="b2b-section cta">
    <div class="cta-bg">
      <picture>
        <source v-if="im.mobile" media="(max-width: 768px)" :srcset="im.mobile" />
        <img v-if="im.pc" :src="im.pc" alt="" />
        <div v-else class="cta-placeholder"></div>
      </picture>
      <div class="cta-scrim"></div>
    </div>
    <div class="b2b-container cta-inner">
      <div class="cta-copy">
        <component :is="tag" :class="['cta-title', size]">{{ settings?.title }}</component>
        <p v-if="settings?.subtitle" class="cta-subtitle">{{ settings.subtitle }}</p>
      </div>
      <form class="cta-form" @submit.prevent="onSubmit">
        <div v-for="(label, i) in fieldList" :key="i" class="cta-field">
          <label>{{ label }}</label>
          <textarea
            v-if="isMessage(label, i)"
            rows="3"
            :placeholder="label"
            v-model="form[i]"
          ></textarea>
          <input
            v-else
            :type="inputType(label)"
            :placeholder="label"
            v-model="form[i]"
          />
        </div>
        <button class="b2b-btn" type="submit">{{ settings?.submitText || 'Send Inquiry' }}</button>
        <p v-if="submitted" class="cta-success">{{ settings?.successText || 'Thank you!' }}</p>
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { headingTag, fontSizeClass, resolveImage } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const tag = computed(() => headingTag(props.settings?.headingTag || 'h2'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'lg'))
const im = computed(() => resolveImage(props.settings?.imagePc, props.settings?.imageMobile))
const fieldList = computed(() =>
  Array.isArray(props.settings?.fields) ? props.settings.fields : []
)
const form = ref<Record<number, string>>({})
const submitted = ref(false)

watch(fieldList, () => { form.value = {}; submitted.value = false }, { deep: true })

function inputType(label: string) {
  const l = label.toLowerCase()
  if (l.includes('email')) return 'email'
  if (l.includes('phone') || l.includes('tel') || l.includes('whatsapp')) return 'tel'
  return 'text'
}
function isMessage(label: string, i: number) {
  const l = label.toLowerCase()
  return l.includes('message') || l.includes('detail') || l.includes('comment') || i === fieldList.value.length - 1
}
// MVP：仅前端演示提交反馈，不接后端
function onSubmit() {
  submitted.value = true
  form.value = {}
}
</script>

<style scoped>
.cta { position: relative; overflow: hidden; background: var(--color-primary); color: #fff; }
.cta-bg { position: absolute; inset: 0; }
.cta-bg picture, .cta-bg img, .cta-placeholder { display: block; width: 100%; height: 100%; }
.cta-bg img { object-fit: cover; }
.cta-placeholder { background: linear-gradient(135deg, var(--color-primary), var(--color-accent)); }
.cta-scrim { position: absolute; inset: 0; background: rgba(8,20,40,.6); }
.cta-inner { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
.cta-title { margin: 0 0 14px; font-weight: 800; }
.cta-subtitle { margin: 0; line-height: 1.7; opacity: .95; }
.cta-form { background: rgba(255,255,255,.96); color: var(--color-text); border-radius: var(--radius); padding: 24px; display: flex; flex-direction: column; gap: 12px; }
.cta-field { display: flex; flex-direction: column; gap: 5px; }
.cta-field label { font-size: .82rem; font-weight: 600; color: #475569; }
.cta-field input, .cta-field textarea { border: 1px solid #cbd5e1; border-radius: 6px; padding: 9px 11px; font-size: .9rem; font-family: inherit; }
.cta-form .b2b-btn { align-self: flex-start; }
.cta-success { margin: 0; color: #15803d; font-size: .86rem; font-weight: 600; }
@media (max-width: 768px) { .cta-inner { grid-template-columns: 1fr; gap: 28px; } }
</style>
