<template>
  <div class="schema-form">
    <div v-for="field in fields" :key="field.key" class="sf-field">
      <!-- 标签行 -->
      <label class="sf-label">
        <span>{{ field.label }}</span>
        <small v-if="field.slot" class="sf-slot">{{ field.slot === 'pc' ? 'PC 端' : '移动端' }}</small>
      </label>

      <!-- text / number / image -->
      <div v-if="field.type === 'text' || field.type === 'number' || field.type === 'image'" class="sf-row">
        <input
          class="sf-input"
          :type="field.type === 'number' ? 'number' : 'text'"
          :value="modelValue[field.key]"
          :placeholder="field.type === 'image' ? '图片 URL 或留空' : ''"
          @input="update(field.key, field.type === 'number' ? Number(($event.target as HTMLInputElement).value) : ($event.target as HTMLInputElement).value)"
        />
        <!-- 图片字段：本地选图转 dataURL，便于预览与 localStorage 持久化 -->
        <label v-if="field.type === 'image'" class="sf-upload">
          选图
          <input type="file" accept="image/*" hidden @change="onImageFile(field.key, $event)" />
        </label>
      </div>
      <div v-if="field.type === 'image' && modelValue[field.key]" class="sf-img-preview">
        <img :src="modelValue[field.key]" :alt="field.label" />
      </div>

      <!-- textarea -->
      <textarea
        v-else-if="field.type === 'textarea'"
        class="sf-textarea"
        rows="3"
        :value="modelValue[field.key]"
        @input="update(field.key, ($event.target as HTMLTextAreaElement).value)"
      ></textarea>

      <!-- select：只从预设档位/枚举选，禁止自由 CSS -->
      <select
        v-else-if="field.type === 'select'"
        class="sf-select"
        :value="modelValue[field.key]"
        @change="update(field.key, ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="opt in optionsOf(field)" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>

      <!-- boolean -->
      <label v-else-if="field.type === 'boolean'" class="sf-check">
        <input type="checkbox" :checked="!!modelValue[field.key]" @change="update(field.key, ($event.target as HTMLInputElement).checked)" />
        <span>{{ modelValue[field.key] ? '开启' : '关闭' }}</span>
      </label>

      <!-- stringArray：可增删字符串列表 -->
      <div v-else-if="field.type === 'stringArray'" class="sf-list">
        <div v-for="(val, idx) in arr(modelValue[field.key])" :key="'sa-' + idx" class="sf-list-row">
          <input class="sf-input" :value="val" @input="updateStringAt(field.key, idx, ($event.target as HTMLInputElement).value)" />
          <button type="button" class="sf-icon-btn" title="删除" @click="removeAt(field.key, idx)">×</button>
        </div>
        <button type="button" class="sf-add" @click="addString(field.key)">+ 添加一项</button>
      </div>

      <!-- array：可增删改的对象数组，递归渲染 itemFields -->
      <div v-else-if="field.type === 'array'" class="sf-array">
        <div v-for="(item, idx) in arr(modelValue[field.key])" :key="'ar-' + idx" class="sf-array-item">
          <div class="sf-array-head">
            <strong>{{ field.itemLabel || '项' }} {{ idx + 1 }}</strong>
            <div class="sf-array-ops">
              <button type="button" class="sf-icon-btn" title="上移" :disabled="idx === 0" @click="moveItem(field.key, idx, -1)">↑</button>
              <button type="button" class="sf-icon-btn" title="下移" :disabled="idx === arr(modelValue[field.key]).length - 1" @click="moveItem(field.key, idx, 1)">↓</button>
              <button type="button" class="sf-icon-btn" title="删除" @click="removeAt(field.key, idx)">×</button>
            </div>
          </div>
          <SchemaForm
            :fields="field.fields || []"
            :model-value="item"
            :enums="enums"
            @update:model-value="(next) => updateItemAt(field.key, idx, next)"
          />
        </div>
        <button type="button" class="sf-add" @click="addItem(field)">+ 添加{{ field.itemLabel || '项' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineOptions } from 'vue'
import type { FieldDef } from '../api/builder'

defineOptions({ name: 'SchemaForm' })

const props = defineProps<{
  fields: FieldDef[]
  modelValue: Record<string, any>
  enums: Record<string, { value: string; label: string }[]>
}>()
const emit = defineEmits<{ (e: 'update:modelValue', v: Record<string, any>): void }>()

function update(key: string, value: any) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}
function arr(v: any): any[] {
  return Array.isArray(v) ? v : []
}
function optionsOf(f: FieldDef) {
  if (f.options) return f.options
  if (f.optionsKey && props.enums[f.optionsKey]) return props.enums[f.optionsKey]
  return []
}

function onImageFile(key: string, e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => update(key, String(reader.result || ''))
  reader.readAsDataURL(file)
}

function updateStringAt(key: string, idx: number, val: string) {
  const next = [...arr(props.modelValue[key])]
  next[idx] = val
  update(key, next)
}
function addString(key: string) {
  update(key, [...arr(props.modelValue[key]), ''])
}
function removeAt(key: string, idx: number) {
  const next = [...arr(props.modelValue[key])]
  next.splice(idx, 1)
  update(key, next)
}
function addItem(field: FieldDef) {
  const tpl: Record<string, any> = {}
  for (const f of field.fields || []) {
    tpl[f.key] = f.default !== undefined ? JSON.parse(JSON.stringify(f.default)) : (f.type === 'boolean' ? false : f.type === 'array' || f.type === 'stringArray' ? [] : '')
  }
  update(field.key, [...arr(props.modelValue[field.key]), tpl])
}
function updateItemAt(key: string, idx: number, item: Record<string, any>) {
  const next = [...arr(props.modelValue[key])]
  next[idx] = item
  update(key, next)
}
function moveItem(key: string, idx: number, delta: number) {
  const next = [...arr(props.modelValue[key])]
  const target = idx + delta
  if (target < 0 || target >= next.length) return
  const [m] = next.splice(idx, 1)
  next.splice(target, 0, m)
  update(key, next)
}
</script>

<style scoped>
.schema-form { display: flex; flex-direction: column; gap: 14px; }
.sf-field { display: flex; flex-direction: column; gap: 6px; }
.sf-label { display: flex; justify-content: space-between; align-items: center; font-size: .85rem; font-weight: 600; color: #334155; }
.sf-slot { font-size: .7rem; font-weight: 500; color: #0b5cad; background: #e0f2fe; padding: 1px 6px; border-radius: 4px; }
.sf-row { display: flex; gap: 6px; }
.sf-input, .sf-textarea, .sf-select { width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 9px; font-size: .88rem; font-family: inherit; color: #1e293b; background: #fff; }
.sf-input:focus, .sf-textarea:focus, .sf-select:focus { outline: 2px solid #93c5fd; border-color: #3b82f6; }
.sf-upload { flex: none; display: inline-flex; align-items: center; padding: 0 10px; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; font-size: .8rem; cursor: pointer; }
.sf-img-preview img { max-width: 100%; max-height: 110px; border-radius: 6px; border: 1px solid #e2e8f0; object-fit: cover; }
.sf-check { display: flex; align-items: center; gap: 8px; font-size: .85rem; cursor: pointer; }
.sf-list, .sf-array { display: flex; flex-direction: column; gap: 8px; }
.sf-list-row { display: flex; gap: 6px; }
.sf-array-item { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; background: #f8fafc; display: flex; flex-direction: column; gap: 10px; }
.sf-array-head { display: flex; justify-content: space-between; align-items: center; font-size: .82rem; color: #475569; }
.sf-array-ops { display: flex; gap: 4px; }
.sf-icon-btn { border: 1px solid #cbd5e1; background: #fff; border-radius: 4px; cursor: pointer; width: 24px; height: 24px; line-height: 1; font-size: .9rem; color: #475569; }
.sf-icon-btn:disabled { opacity: .4; cursor: default; }
.sf-add { align-self: flex-start; border: 1px dashed #93c5fd; background: #eff6ff; color: #1d4ed8; border-radius: 6px; padding: 6px 12px; font-size: .82rem; cursor: pointer; }
</style>
