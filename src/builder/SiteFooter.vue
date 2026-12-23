<template>
  <footer class="site-footer" :data-theme="theme">
    <div class="b2b-container">
      <div class="sf-top">
        <div class="sf-about">
          <strong class="sf-brand">{{ g.brand || 'B2B Store' }}</strong>
          <p v-if="g.footerText" class="sf-text">{{ g.footerText }}</p>
        </div>
        <nav v-if="footerLinks.length" class="sf-links">
          <a v-for="(link, i) in footerLinks" :key="i" :href="link.link || '#'">{{ link.text }}</a>
        </nav>
      </div>
      <div class="sf-bottom">
        <span>© {{ year }} {{ g.brand || 'B2B Store' }}. {{ g.copyright || 'All rights reserved.' }}</span>
        <!-- 合规保留：模板来源署名，始终显示 -->
        <span class="sf-attribution">Template base: {{ attribution }}</span>
      </div>
    </div>

    <!-- WhatsApp 悬浮按钮（原生 Vue 状态，号码来自 global.whatsapp） -->
    <a
      v-if="g.whatsapp"
      :class="['sf-whatsapp', { 'sf-whatsapp-preview': preview }]"
      :href="'https://wa.me/' + String(g.whatsapp).replace(/[^0-9]/g, '')"
      target="_blank"
      rel="noopener"
      aria-label="WhatsApp"
    >WA</a>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import schemaJson from './schema/modules.json'

const props = defineProps<{ global: Record<string, any>; preview?: boolean }>()
const g = computed(() => props.global || {})
const footerLinks = computed(() => Array.isArray(g.value.footerLinks) ? g.value.footerLinks : [])
const theme = computed(() => g.value.theme || 'ocean')
const year = new Date().getFullYear()
const attribution = (schemaJson as any).attribution || 'HTML Codex'
</script>

<style scoped>
.site-footer { position: relative; background: #0f172a; color: #cbd5e1; padding: 48px 0 24px; font-size: .88rem; }
.sf-top { display: flex; justify-content: space-between; gap: 40px; flex-wrap: wrap; padding-bottom: 28px; border-bottom: 1px solid rgba(255,255,255,.12); }
.sf-brand { font-size: 1.15rem; color: #fff; }
.sf-text { margin: 10px 0 0; max-width: 460px; line-height: 1.7; color: #94a3b8; }
.sf-links { display: flex; flex-direction: column; gap: 8px; min-width: 160px; }
.sf-links a { color: #cbd5e1; text-decoration: none; }
.sf-links a:hover { color: #fff; }
.sf-bottom { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-top: 20px; color: #94a3b8; font-size: .8rem; }
.sf-attribution { opacity: .8; }
.sf-whatsapp { position: fixed; right: 20px; bottom: 20px; z-index: 60; width: 52px; height: 52px; border-radius: 50%; background: #25d366; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: .9rem; text-decoration: none; box-shadow: 0 4px 14px rgba(0,0,0,.25); }
.sf-whatsapp-preview { position: absolute; bottom: 16px; right: 16px; }
</style>
