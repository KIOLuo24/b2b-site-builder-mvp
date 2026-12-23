<template>
  <section class="b2b-section logos">
    <div class="b2b-container">
      <component :is="tag" :class="['logos-title', size]">{{ settings?.title }}</component>
      <div class="logos-row">
        <div v-for="(item, i) in items" :key="i" class="logo-cell">
          <picture>
            <source v-if="im(item).mobile" media="(max-width: 768px)" :srcset="im(item).mobile" />
            <img v-if="im(item).pc" :src="im(item).pc" :alt="item.name || ''" />
          </picture>
          <span v-if="!im(item).pc" class="logo-text">{{ item.name }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { headingTag, fontSizeClass, resolveImage } from '../helpers'

const props = defineProps<{ settings: Record<string, any> }>()
const items = computed(() => Array.isArray(props.settings?.items) ? props.settings.items : [])
const tag = computed(() => headingTag(props.settings?.headingTag || 'h3'))
const size = computed(() => fontSizeClass(props.settings?.headingSize || 'md'))
const im = (item: any) => resolveImage(item?.imagePc, item?.imageMobile)
</script>

<style scoped>
.logos { background: var(--color-bg); padding: 40px 0; }
.logos-title { margin: 0 0 22px; color: var(--color-text); font-weight: 700; text-align: center; }
.logos-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 16px; }
.logo-cell { min-width: 110px; height: 60px; padding: 0 18px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.logo-cell img { max-width: 100%; max-height: 44px; object-fit: contain; }
.logo-text { font-weight: 700; color: var(--color-primary); font-size: 1.05rem; letter-spacing: .5px; }
</style>
