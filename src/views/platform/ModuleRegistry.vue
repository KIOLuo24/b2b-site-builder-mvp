<template>
  <div class="registry">
    <header class="reg-head">
      <div>
        <h1>平台端 · 模块注册中心</h1>
        <p>启用/停用模块。停用后商家端「新增模块」列表不再出现该模块，导出 JSON 也仅包含启用模块。</p>
      </div>
      <button class="btn-primary" type="button" @click="exportJson">导出启用模块的 Schema JSON</button>
    </header>

    <div class="reg-list">
      <div v-for="m in allModules" :key="m.type" class="reg-card">
        <div class="reg-card-main">
          <div class="reg-card-title">
            <strong>{{ m.def.label }}</strong>
            <code>{{ m.type }}</code>
            <span :class="['badge', m.enabled ? 'on' : 'off']">{{ m.enabled ? '已启用' : '已停用' }}</span>
          </div>
          <p>{{ m.def.description || '' }}</p>
          <small>字段：{{ m.def.fields.map((f) => f.key).join(', ') }}</small>
        </div>
        <label class="switch">
          <input type="checkbox" :checked="m.enabled" @change="toggle(m.type, ($event.target as HTMLInputElement).checked)" />
          <span class="slider"></span>
        </label>
      </div>
    </div>

    <section class="export-box">
      <h3>导出预览（仅启用模块）</h3>
      <pre>{{ exportPreview }}</pre>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getModules, setModuleEnabled, exportEnabledSchema, type SchemaRoot } from '../../api/builder'

const schema = ref<SchemaRoot | null>(null)
const allTypes = ref<string[]>([])
const enabled = ref<string[]>([])

const allModules = computed(() =>
  allTypes.value.map((type) => ({
    type,
    def: schema.value?.modules[type] || { label: type, fields: [] },
    enabled: enabled.value.includes(type),
  }))
)

const exportPreview = computed(() =>
  JSON.stringify(exportEnabledSchema(enabled.value), null, 2)
)

async function load() {
  const res = await getModules()
  schema.value = res.schema
  allTypes.value = res.allTypes
  enabled.value = res.enabled
}
async function toggle(type: string, on: boolean) {
  enabled.value = await setModuleEnabled(type, on)
}
function exportJson() {
  const blob = new Blob([exportPreview.value], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'enabled-modules.schema.json'
  a.click()
  URL.revokeObjectURL(url)
}
onMounted(load)
</script>

<style scoped>
.registry { max-width: 960px; margin: 0 auto; padding: 32px 24px; }
.reg-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 24px; }
.reg-head h1 { margin: 0 0 6px; font-size: 1.6rem; }
.reg-head p { margin: 0; color: #64748b; font-size: .9rem; }
.btn-primary { border: 0; background: #0b5cad; color: #fff; border-radius: 6px; padding: 10px 16px; font-size: .88rem; cursor: pointer; white-space: nowrap; }
.reg-list { display: flex; flex-direction: column; gap: 12px; }
.reg-card { display: flex; justify-content: space-between; align-items: center; gap: 20px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; }
.reg-card-title { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.reg-card-title code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: .8rem; color: #475569; }
.reg-card p { margin: 6px 0; color: #64748b; font-size: .86rem; }
.reg-card small { color: #94a3b8; font-size: .76rem; }
.badge { font-size: .74rem; padding: 2px 8px; border-radius: 999px; }
.badge.on { background: #dcfce7; color: #15803d; }
.badge.off { background: #f1f5f9; color: #64748b; }
.switch { position: relative; display: inline-block; width: 44px; height: 24px; flex: none; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; inset: 0; background: #cbd5e1; border-radius: 24px; cursor: pointer; transition: .2s; }
.slider::before { content: ''; position: absolute; width: 18px; height: 18px; left: 3px; top: 3px; background: #fff; border-radius: 50%; transition: .2s; }
.switch input:checked + .slider { background: #0b5cad; }
.switch input:checked + .slider::before { transform: translateX(20px); }
.export-box { margin-top: 28px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; }
.export-box h3 { margin: 0 0 10px; font-size: 1rem; }
.export-box pre { max-height: 300px; overflow: auto; background: #0f172a; color: #e2e8f0; border-radius: 8px; padding: 14px; font-size: .76rem; }
</style>
