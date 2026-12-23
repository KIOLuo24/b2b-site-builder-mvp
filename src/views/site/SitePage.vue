<template>
  <div class="site-page">
    <PageRenderer :page="page" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PageRenderer from '../../builder/PageRenderer.vue'
import { applySeoMeta } from '../../builder/seo'
import { getPage, getPageKeys, type PageData } from '../../api/builder'

const route = useRoute()
const page = ref<PageData | null>(null)

async function load() {
  let key = (route.params.pageKey as string) || 'home'
  // 非法 pageKey 回退首页
  if (!getPageKeys().some((p) => p.pageKey === key)) key = 'home'
  page.value = await getPage(key, 'published')
}

onMounted(load)
watch(() => route.params.pageKey, load)
// SEO 内容层按当前页面独立生效
watch(page, (p) => { if (p) applySeoMeta(p.global) }, { immediate: true })
</script>

<style scoped>
.site-page { min-height: 100vh; display: flex; flex-direction: column; }
</style>
