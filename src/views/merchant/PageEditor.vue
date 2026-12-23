<template>
  <div class="editor">
    <!-- 顶部工具栏 -->
    <header class="ed-toolbar">
      <div class="ed-toolbar-left">
        <strong>商家端 · 页面装修</strong>
        <label class="page-picker">
          当前页面：
          <select :value="currentKey" @change="switchPage(($event.target as HTMLSelectElement).value)">
            <option v-for="p in pageList" :key="p.pageKey" :value="p.pageKey">{{ p.label }}</option>
          </select>
        </label>
        <span v-if="statusText" class="ed-status">{{ statusText }}</span>
      </div>
      <div class="ed-toolbar-right">
        <button type="button" @click="showNewPage = true">+ 新建页面</button>
        <button type="button" :disabled="currentKey === 'home'" @click="removePage">删除页面</button>
        <div class="device-switch">
          <button type="button" :class="{ active: device === 'pc' }" @click="device = 'pc'">PC</button>
          <button type="button" :class="{ active: device === 'mobile' }" @click="device = 'mobile'">Mobile</button>
        </div>
        <button type="button" @click="loadDefault">载入默认模板</button>
        <button type="button" @click="save">保存草稿</button>
        <button type="button" @click="showImport = true">导入 AI 页面 JSON</button>
        <button class="btn-publish" type="button" @click="publish">发布</button>
      </div>
    </header>

    <div class="ed-body">
      <!-- 左栏：模块列表 + 新增模块 + 配置入口 -->
      <aside class="ed-left">
        <h3>页面模块</h3>
        <p class="ed-sub">点击选中编辑；可上下移、显隐、删除</p>
        <div class="layer-list">
          <div
            v-for="(b, i) in page.blocks"
            :key="b.id"
            :class="['layer-item', { selected: selectedId === b.id, hidden: b.visible === false }]"
            @click="selectedId = b.id"
          >
            <span class="layer-name">{{ labelOf(b.type) }}</span>
            <div class="layer-ops" @click.stop>
              <button title="上移" :disabled="i === 0" @click="move(i, -1)">↑</button>
              <button title="下移" :disabled="i === page.blocks.length - 1" @click="move(i, 1)">↓</button>
              <button :title="b.visible === false ? '显示' : '隐藏'" @click="toggleVisible(b)">{{ b.visible === false ? '◌' : '◉' }}</button>
              <button title="删除" @click="remove(i)">×</button>
            </div>
          </div>
        </div>

        <h3>新增模块</h3>
        <div class="add-list">
          <button v-for="t in enabledTypes" :key="t" type="button" @click="addModule(t)">+ {{ labelOf(t) }}</button>
          <p v-if="!enabledTypes.length" class="ed-sub">平台端未启用任何模块</p>
        </div>

        <div class="config-entries">
          <button :class="['global-btn', { active: selectedId === '__seo__' }]" type="button" @click="selectedId = '__seo__'">本页 SEO 配置</button>
          <button :class="['global-btn', { active: selectedId === '__site__' }]" type="button" @click="selectedId = '__site__'">站点设置（导航 / 页脚）</button>
          <a class="view-live" :href="'#/site/' + currentKey" target="_blank">查看用户端此页 ↗</a>
        </div>
      </aside>

      <!-- 中栏：预览区（受控宽度 + 主题变量，共用 PageRenderer） -->
      <main class="ed-center">
        <div :class="['preview-frame', device]">
          <PageRenderer :page="page" preview @navigate="switchPage" />
        </div>
      </main>

      <!-- 右栏：属性面板 -->
      <aside class="ed-right">
        <template v-if="selectedBlock">
          <h3>{{ labelOf(selectedBlock.type) }}</h3>
          <p class="ed-sub">模块 ID：<code>{{ selectedBlock.id }}</code></p>
          <SchemaForm
            :fields="fieldsOf(selectedBlock.type)"
            :model-value="selectedBlock.settings"
            :enums="enums"
            @update:model-value="updateSelectedSettings"
          />
        </template>
        <template v-else-if="selectedId === '__seo__'">
          <h3>本页 SEO 配置</h3>
          <p class="ed-sub">仅作用于当前页面 <code>{{ currentKey }}</code>；发布后在用户端此页 <code>&lt;head&gt;</code> 生效</p>
          <SchemaForm
            :fields="seoFields"
            :model-value="pageSeo"
            :enums="enums"
            @update:model-value="(v) => { pageSeo = v; syncPreview() }"
          />
          <p class="ed-sub seo-note">技术层 SEO（sitemap/robots/canonical/SSR）待静态导出上线阶段接入。</p>
        </template>
        <template v-else-if="selectedId === '__site__'">
          <h3>站点设置（全站共享）</h3>
          <p class="ed-sub">品牌、主题、导航、页脚等，所有页面共用</p>
          <div class="global-tabs">
            <button
              v-for="grp in siteGroups"
              :key="grp.key"
              type="button"
              :class="{ active: activeSiteGroup === grp.key }"
              @click="activeSiteGroup = grp.key"
            >{{ grp.label }}</button>
          </div>
          <SchemaForm
            :fields="activeSiteFields"
            :model-value="siteGlobal"
            :enums="enums"
            @update:model-value="(v) => { siteGlobal = v; syncPreview() }"
          />
        </template>
        <template v-else>
          <p class="ed-sub">在左侧选中一个模块开始编辑</p>
        </template>
      </aside>
    </div>

    <!-- 新建页面弹窗 -->
    <div v-if="showNewPage" class="modal-mask" @click.self="showNewPage = false">
      <div class="modal modal-sm">
        <h3>新建页面</h3>
        <p class="ed-sub">页面标识用于 URL：<code>#/site/页面标识</code></p>
        <input v-model="newPageKey" class="modal-input" placeholder="如：custom-parts" />
        <p v-if="newPageError" class="import-error">{{ newPageError }}</p>
        <div class="modal-actions">
          <button type="button" @click="showNewPage = false">取消</button>
          <button class="btn-publish" type="button" @click="addPage">创建</button>
        </div>
      </div>
    </div>

    <!-- 导入 AI 页面 JSON 弹窗 -->
    <div v-if="showImport" class="modal-mask" @click.self="showImport = false">
      <div class="modal">
        <h3>导入 AI 页面 JSON</h3>
        <p class="ed-sub">粘贴符合 Schema 的页面 JSON（至少包含 <code>blocks</code> 数组）</p>
        <textarea v-model="importText" rows="12" placeholder='{ "blocks": [ { "type": "heroCarousel", "settings": {...} } ] }'></textarea>
        <p v-if="importError" class="import-error">{{ importError }}</p>
        <div class="modal-actions">
          <button type="button" @click="showImport = false">取消</button>
          <button class="btn-publish" type="button" @click="applyImport">校验并导入预览</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageRenderer from '../../builder/PageRenderer.vue'
import SchemaForm from '../../builder/SchemaForm.vue'
import {
  getModules, getPage, getPageSeo, getSiteGlobal, saveSiteGlobal,
  saveDraft, publishPage, validatePageJson, makeDefaultSettings, getDefaultPage,
  getPageKeys, createPage, deletePage, effectiveGlobal,
  type PageData, type Block, type SchemaRoot, type GlobalGroup,
} from '../../api/builder'

const route = useRoute()
const router = useRouter()
const schema = ref<SchemaRoot | null>(null)
const enabledTypes = ref<string[]>([])
const pageList = ref(getPageKeys())
const currentKey = ref('home')
const page = ref<PageData>({ pageKey: 'home', global: {}, blocks: [] })
const siteGlobal = ref<Record<string, any>>({})
const pageSeo = ref<Record<string, any>>({})
const selectedId = ref<string | null>(null)
const device = ref<'pc' | 'mobile'>('pc')
const statusText = ref('')
const showImport = ref(false)
const importText = ref('')
const importError = ref('')
const showNewPage = ref(false)
const newPageKey = ref('')
const newPageError = ref('')

const enums = computed(() => schema.value?.enums || {})
const siteGroups = computed<GlobalGroup[]>(() => (schema.value?.global?.groups || []).filter((g) => g.scope !== 'page'))
const activeSiteGroup = ref('site')
const activeSiteFields = computed(() => (schema.value?.global?.fields || []).filter((f) => f.group === activeSiteGroup.value))
const seoFields = computed(() => (schema.value?.global?.fields || []).filter((f) => f.group === 'seo'))
const selectedBlock = computed(() => page.value.blocks.find((b) => b.id === selectedId.value) || null)

function updateSelectedSettings(v: Record<string, any>) {
  const b = page.value.blocks.find((x) => x.id === selectedId.value)
  if (b) b.settings = v
}
const labelOf = (type: string) => schema.value?.modules[type]?.label || type
const fieldsOf = (type: string) => schema.value?.modules[type]?.fields || []

let flash: ReturnType<typeof setTimeout> | null = null
function status(msg: string) {
  statusText.value = msg
  if (flash) clearTimeout(flash)
  flash = setTimeout(() => (statusText.value = ''), 3000)
}

function syncPreview() {
  // 预览用内存中的站点级 + 当前页面级 SEO 合并，实时反映编辑
  page.value.global = effectiveGlobal(pageSeo.value, siteGlobal.value)
}

async function load(key?: string) {
  const target = key || (route.query.page as string) || 'home'
  currentKey.value = pageList.value.some((p) => p.pageKey === target) ? target : 'home'
  const [mods, data] = await Promise.all([getModules(), getPage(currentKey.value, 'draft')])
  schema.value = mods.schema
  enabledTypes.value = mods.enabled
  siteGlobal.value = getSiteGlobal()
  pageSeo.value = getPageSeo(currentKey.value, 'draft')
  page.value = data
  selectedId.value = data.blocks[0]?.id || null
}
async function switchPage(key: string) {
  if (!pageList.value.some((p) => p.pageKey === key)) return
  await saveSiteGlobal(siteGlobal.value)
  currentKey.value = key
  await router.replace({ query: { page: key } })
  await load(key)
  status(`已切换到「${key}」`)
}
function addPage() {
  newPageError.value = ''
  try {
    const meta = createPage(newPageKey.value)
    pageList.value = getPageKeys()
    showNewPage.value = false
    newPageKey.value = ''
    switchPage(meta.pageKey)
  } catch (e: any) {
    newPageError.value = e.message
  }
}
function removePage() {
  if (currentKey.value === 'home') return
  if (!confirm(`删除页面「${currentKey.value}」及其草稿/发布版本？`)) return
  deletePage(currentKey.value)
  pageList.value = getPageKeys()
  switchPage('home')
  status('页面已删除')
}

function uid(type: string) {
  return `${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}
function addModule(type: string) {
  page.value.blocks.push({ id: uid(type), type, visible: true, settings: makeDefaultSettings(type) })
  selectedId.value = page.value.blocks[page.value.blocks.length - 1].id
  status(`已新增 ${labelOf(type)}`)
}
function move(i: number, delta: number) {
  const t = i + delta
  if (t < 0 || t >= page.value.blocks.length) return
  const [m] = page.value.blocks.splice(i, 1)
  page.value.blocks.splice(t, 0, m)
}
function toggleVisible(b: Block) { b.visible = b.visible === false }
function remove(i: number) {
  const removed = page.value.blocks[i]
  page.value.blocks.splice(i, 1)
  if (selectedId.value === removed.id) selectedId.value = null
}

async function loadDefault() {
  if (!confirm('用默认模板覆盖当前页面草稿？（已发布版本不受影响）')) return
  page.value = getDefaultPage(currentKey.value)
  pageSeo.value = {}
  syncPreview()
  selectedId.value = page.value.blocks[0]?.id || null
  status('已载入默认模板（记得保存草稿 / 发布）')
}
async function save() {
  await saveSiteGlobal(siteGlobal.value)
  await saveDraft(currentKey.value, { ...page.value, global: pageSeo.value })
  syncPreview()
  status('草稿已保存')
}
async function publish() {
  await save()
  await publishPage(currentKey.value)
  status('已发布，用户端可见')
}
function applyImport() {
  importError.value = ''
  let parsed: any
  try { parsed = JSON.parse(importText.value) }
  catch (e: any) { importError.value = `JSON 解析失败：${e.message}`; return }
  const res = validatePageJson(parsed)
  if (!res.ok) { importError.value = res.error; return }
  page.value = res.data
  pageSeo.value = { ...res.data.global }
  syncPreview()
  selectedId.value = res.data.blocks[0]?.id || null
  showImport.value = false
  importText.value = ''
  status('导入成功，已载入预览（记得保存草稿 / 发布）')
}
onMounted(() => load())
</script>

<style scoped>
.editor { height: 100vh; display: flex; flex-direction: column; }
.ed-toolbar { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: #0f172a; color: #f8fafc; gap: 12px; flex-wrap: wrap; }
.ed-toolbar-left { display: flex; align-items: center; gap: 14px; font-size: .9rem; }
.page-picker { color: #94a3b8; font-size: .8rem; display: flex; align-items: center; gap: 6px; }
.page-picker select { background: #1e293b; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; padding: 5px 8px; font-size: .84rem; cursor: pointer; }
.ed-status { background: #14532d; color: #dcfce7; padding: 3px 10px; border-radius: 999px; font-size: .78rem; }
.ed-toolbar-right { display: flex; align-items: center; gap: 8px; }
.ed-toolbar-right button, .device-switch button { border: 1px solid #334155; background: #1e293b; color: #e2e8f0; border-radius: 6px; padding: 6px 12px; font-size: .82rem; cursor: pointer; }
.ed-toolbar-right button:disabled { opacity: .4; cursor: default; }
.ed-toolbar-right .btn-publish { background: #0b5cad; border-color: #0b5cad; color: #fff; }
.device-switch { display: flex; border-radius: 6px; overflow: hidden; }
.device-switch button { border-radius: 0; border-right: 0; }
.device-switch button.active { background: #0b5cad; border-color: #0b5cad; color: #fff; }
.ed-body { flex: 1; display: grid; grid-template-columns: 240px 1fr 320px; min-height: 0; }
.ed-left, .ed-right { background: #fff; overflow: auto; padding: 14px; border-right: 1px solid #e2e8f0; }
.ed-right { border-right: 0; border-left: 1px solid #e2e8f0; }
.ed-left h3, .ed-right h3 { margin: 6px 0 4px; font-size: .92rem; }
.ed-sub { color: #94a3b8; font-size: .76rem; margin: 0 0 10px; }
.layer-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
.layer-item { display: flex; justify-content: space-between; align-items: center; gap: 6px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 8px; cursor: pointer; font-size: .84rem; }
.layer-item.selected { border-color: #0b5cad; background: #eff6ff; }
.layer-item.hidden { opacity: .5; }
.layer-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.layer-ops { display: flex; gap: 2px; }
.layer-ops button { border: 0; background: transparent; cursor: pointer; font-size: .8rem; color: #64748b; padding: 2px 3px; }
.layer-ops button:disabled { opacity: .3; }
.add-list { display: flex; flex-direction: column; gap: 6px; }
.add-list button { border: 1px dashed #93c5fd; background: #eff6ff; color: #1d4ed8; border-radius: 6px; padding: 6px 8px; font-size: .8rem; cursor: pointer; text-align: left; }
.config-entries { margin-top: 16px; display: flex; flex-direction: column; gap: 6px; }
.global-btn { width: 100%; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 6px; padding: 8px; font-size: .82rem; cursor: pointer; }
.global-btn.active { border-color: #0b5cad; background: #eff6ff; color: #0b5cad; font-weight: 600; }
.view-live { display: block; text-align: center; font-size: .76rem; color: #0b5cad; text-decoration: none; padding: 4px; }
.global-tabs { display: flex; gap: 4px; margin-bottom: 14px; border-bottom: 1px solid #e2e8f0; }
.global-tabs button { flex: 1; border: 0; border-bottom: 2px solid transparent; background: transparent; padding: 7px 4px; font-size: .8rem; color: #64748b; cursor: pointer; }
.global-tabs button.active { color: #0b5cad; border-bottom-color: #0b5cad; font-weight: 700; }
.seo-note { margin-top: 14px; line-height: 1.5; }
.ed-center { background: #e2e8f0; overflow: auto; padding: 20px; display: flex; justify-content: center; align-items: flex-start; }
.preview-frame { background: #fff; box-shadow: 0 4px 20px rgba(0,0,0,.12); overflow: hidden; width: 100%; transition: width .2s; }
.preview-frame.mobile { width: 390px; }
.modal-mask { position: fixed; inset: 0; background: rgba(15,23,42,.6); display: flex; align-items: center; justify-content: center; z-index: 50; }
.modal { background: #fff; border-radius: 10px; padding: 20px; width: min(640px, 92vw); }
.modal-sm { width: min(420px, 92vw); }
.modal h3 { margin: 0 0 6px; }
.modal textarea, .modal-input { width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; font-family: monospace; font-size: .82rem; }
.import-error { color: #b91c1c; font-size: .84rem; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
.modal-actions button { border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 6px; padding: 7px 14px; cursor: pointer; }
.modal-actions .btn-publish { background: #0b5cad; border-color: #0b5cad; color: #fff; }
</style>
