/**
 * 接口契约封装（MVP 阶段）
 * - 默认 USE_BACKEND = false：使用 localStorage 模拟持久化，刷新不丢数据。
 * - 预留后端 REST 开关：把 USE_BACKEND 改为 true 并配置 API_BASE 即可切换到真实后端，
 *   三端页面无需改动（契约保持一致）。
 *
 * 配置分层（协议唯一真源 modules.json 的 global.groups[].scope）：
 *   scope='site' → 站点级配置（全站一份：品牌/主题/导航/页脚/默认语言）
 *   scope='page' → 页面级 SEO（每个 pageKey 独立：seoTitle/description/keywords/ogImage/lang）
 *
 * 契约：
 *   getModules()
 *   getPage(pageKey, mode: 'draft' | 'published')   // 返回 site + page 合并后的 global（供渲染）
 *   saveDraft(pageKey, pageData)
 *   publishPage(pageKey)
 * 另含：getSiteGlobal / saveSiteGlobal / getPageSeo / getPageKeys / createPage / deletePage /
 *      setModuleEnabled / exportEnabledSchema / validatePageJson / makeDefaultSettings / getDefaultPage
 */
import schemaJson from '../builder/schema/modules.json'
import defaultHome from '../builder/schema/home.default.json'
import pagesDefault from '../builder/schema/pages.default.json'

export const USE_BACKEND = false
export const API_BASE = '/api/builder'

export type PageMode = 'draft' | 'published'

export interface FieldDef {
  key: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'boolean' | 'number' | 'image' | 'stringArray' | 'array'
  default?: any
  options?: { value: string; label: string }[]
  optionsKey?: string
  slot?: 'pc' | 'mobile'
  group?: string
  scope?: 'site' | 'page'
  hint?: string
  itemLabel?: string
  fields?: FieldDef[]
}

export interface GlobalGroup {
  key: string
  label: string
  scope: 'site' | 'page'
}

export interface ModuleDef {
  label: string
  description?: string
  fields: FieldDef[]
}

export interface SchemaRoot {
  version: number
  description?: string
  enums: Record<string, { value: string; label: string }[]>
  global: {
    label: string
    groups?: GlobalGroup[]
    fields: FieldDef[]
  }
  modules: Record<string, ModuleDef>
  attribution?: string
}

export interface Block {
  id: string
  type: string
  visible: boolean
  settings: Record<string, any>
}

export interface PageData {
  pageKey: string
  global: Record<string, any>
  blocks: Block[]
}

export interface PageMeta {
  pageKey: string
  label: string
  builtin: boolean
}

const K = {
  enabled: 'b2b_builder:enabledModules',
  site: 'b2b_builder:site',
  pageKeys: 'b2b_builder:pageKeys',
  draft: (pageKey: string) => `b2b_builder:page:${pageKey}:draft`,
  published: (pageKey: string) => `b2b_builder:page:${pageKey}:published`,
}

const schema = schemaJson as SchemaRoot
const ALL_TYPES = Object.keys(schema.modules)
const PAGE_SEEDS = pagesDefault as Record<string, { label: string; global: Record<string, any>; blocks: Block[] }>
const BUILTIN_KEYS = ['home', ...Object.keys(PAGE_SEEDS)]

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v))
}
function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function lsSet(key: string, value: any): void {
  localStorage.setItem(key, JSON.stringify(value))
}

/** 站点级字段 key 集合 / 页面级字段 key 集合（由 schema 唯一真源派生） */
const SITE_KEYS = schema.global.fields.filter((f) => groupScope(f.group) !== 'page').map((f) => f.key)
const PAGE_KEYS_SEO = schema.global.fields.filter((f) => groupScope(f.group) === 'page').map((f) => f.key)

function groupScope(group?: string): 'site' | 'page' {
  const g = (schema.global.groups || []).find((x) => x.key === group)
  return g?.scope || 'site'
}
function pick(obj: Record<string, any>, keys: string[]): Record<string, any> {
  const out: Record<string, any> = {}
  for (const k of keys) if (obj && k in obj) out[k] = clone(obj[k])
  return out
}

/** 种子页面（按 pageKey 返回对应默认页，home 用 home.default.json，其余用 pages.default.json） */
function seedPage(pageKey: string): PageData {
  if (pageKey === 'home') {
    const d = clone(defaultHome) as PageData
    d.global = pick(mergeGlobal(d.global), PAGE_KEYS_SEO)
    return d
  }
  const seed = PAGE_SEEDS[pageKey]
  if (seed) {
    return {
      pageKey,
      global: pick(mergeGlobal(seed.global), PAGE_KEYS_SEO),
      blocks: clone(seed.blocks),
    }
  }
  // 用户新建页面：一个最小可用模板
  return {
    pageKey,
    global: pick(mergeGlobal({ seoTitle: pageKey }), PAGE_KEYS_SEO),
    blocks: [
      { id: 'hero_' + pageKey, type: 'heroCarousel', visible: true, settings: makeDefaultSettings('heroCarousel') },
      { id: 'cta_' + pageKey, type: 'ctaForm', visible: true, settings: makeDefaultSettings('ctaForm') },
    ],
  }
}

/** 确保某页面有草稿/发布种子；并登记到页面列表 */
function seedIfNeeded(pageKey: string): void {
  if (localStorage.getItem(K.draft(pageKey)) === null) {
    lsSet(K.draft(pageKey), seedPage(pageKey))
  }
  if (localStorage.getItem(K.published(pageKey)) === null) {
    lsSet(K.published(pageKey), seedPage(pageKey))
  }
  const keys = lsGet<string[]>(K.pageKeys, [])
  if (!keys.includes(pageKey)) lsSet(K.pageKeys, [...keys, pageKey])
}

/** 站点级配置默认值（schema 默认 + 首页种子中的 site 字段） */
function defaultSiteGlobal(): Record<string, any> {
  const out: Record<string, any> = {}
  for (const f of schema.global.fields) {
    if (f.default !== undefined) out[f.key] = clone(f.default)
  }
  Object.assign(out, pick(defaultHome.global as Record<string, any>, SITE_KEYS))
  return out
}

export function getSiteGlobal(): Record<string, any> {
  const saved = lsGet<Record<string, any> | null>(K.site, null)
  return { ...defaultSiteGlobal(), ...(saved ? pick(saved, SITE_KEYS) : {}) }
}
export async function saveSiteGlobal(siteGlobal: Record<string, any>): Promise<Record<string, any>> {
  const payload = pick({ ...getSiteGlobal(), ...siteGlobal }, SITE_KEYS)
  if (USE_BACKEND) return backendPost('/site', payload)
  lsSet(K.site, payload)
  return payload
}

/** 用 schema.global 的默认值补齐缺失字段（旧草稿/AI JSON 升级兜底，不覆盖已有值） */
export function mergeGlobal(global: any): Record<string, any> {
  const out = defaultSiteGlobal()
  for (const f of schema.global.fields) {
    if (f.default !== undefined) out[f.key] = clone(f.default)
  }
  if (global && typeof global === 'object') {
    for (const [k, v] of Object.entries(global)) out[k] = clone(v)
  }
  return out
}

/** 合并站点级配置 + 页面级 SEO（供渲染与 SEO head 写入） */
export function effectiveGlobal(pageSeo: Record<string, any>, siteOverride?: Record<string, any>): Record<string, any> {
  return { ...(siteOverride || getSiteGlobal()), ...pick(mergeGlobal(pageSeo), PAGE_KEYS_SEO) }
}

/** 读取页面数据；返回的 global 为「站点级 + 页面级 SEO」合并结果 */
export async function getPage(pageKey: string, mode: PageMode = 'draft'): Promise<PageData> {
  if (USE_BACKEND) {
    return backendGet(`/pages/${encodeURIComponent(pageKey)}?mode=${mode}`)
  }
  seedIfNeeded(pageKey)
  const key = mode === 'draft' ? K.draft(pageKey) : K.published(pageKey)
  const page = clone(lsGet<PageData>(key, seedPage(pageKey)))
  page.global = effectiveGlobal(pick(page.global || {}, PAGE_KEYS_SEO))
  return page
}

/** 仅读取页面级 SEO 字段（商家端「本页 SEO」面板用） */
export function getPageSeo(pageKey: string, mode: PageMode = 'draft'): Record<string, any> {
  seedIfNeeded(pageKey)
  const key = mode === 'draft' ? K.draft(pageKey) : K.published(pageKey)
  const page = lsGet<PageData>(key, seedPage(pageKey))
  return pick(mergeGlobal(page.global), PAGE_KEYS_SEO)
}

/** 保存草稿：只写页面级 SEO + blocks；站点级字段不受影响（由 saveSiteGlobal 单独管理） */
export async function saveDraft(pageKey: string, pageData: PageData): Promise<PageData> {
  const payload: PageData = {
    pageKey,
    global: pick(pageData.global || {}, PAGE_KEYS_SEO),
    blocks: clone(pageData.blocks || []),
  }
  if (USE_BACKEND) {
    return backendPost(`/pages/${encodeURIComponent(pageKey)}/draft`, payload)
  }
  lsSet(K.draft(pageKey), payload)
  return clone(payload)
}

/** 发布：把当前草稿提升为 published 版本 */
export async function publishPage(pageKey: string): Promise<PageData> {
  if (USE_BACKEND) {
    return backendPost(`/pages/${encodeURIComponent(pageKey)}/publish`)
  }
  seedIfNeeded(pageKey)
  const draft = clone(lsGet<PageData>(K.draft(pageKey), seedPage(pageKey)))
  lsSet(K.published(pageKey), draft)
  return clone(draft)
}

/** 页面列表（预置 + 用户自建） */
export function getPageKeys(): PageMeta[] {
  const saved = lsGet<string[]>(K.pageKeys, [])
  const keys = Array.from(new Set([...BUILTIN_KEYS, ...saved]))
  return keys.map((pageKey) => {
    const builtin = BUILTIN_KEYS.includes(pageKey)
    const label = builtin
      ? (pageKey === 'home' ? 'Home（首页）' : PAGE_SEEDS[pageKey]?.label || pageKey)
      : pageKey
    return { pageKey, label, builtin }
  })
}

/** 新建页面（pageKey 需唯一） */
export function createPage(pageKey: string, label?: string): PageMeta {
  const key = pageKey.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
  if (!key) throw new Error('页面标识不能为空')
  if (getPageKeys().some((p) => p.pageKey === key)) throw new Error('页面标识已存在: ' + key)
  lsSet(K.draft(key), seedPage(key))
  lsSet(K.published(key), seedPage(key))
  const keys = lsGet<string[]>(K.pageKeys, [])
  lsSet(K.pageKeys, [...keys, key])
  return { pageKey: key, label: label || key, builtin: false }
}

/** 删除页面（首页不可删除） */
export function deletePage(pageKey: string): void {
  if (pageKey === 'home') throw new Error('首页不可删除')
  localStorage.removeItem(K.draft(pageKey))
  localStorage.removeItem(K.published(pageKey))
  const keys = lsGet<string[]>(K.pageKeys, []).filter((k) => k !== pageKey)
  lsSet(K.pageKeys, keys)
}

/** 获取协议 Schema 与当前启用的模块类型。 */
export async function getModules(): Promise<{
  schema: SchemaRoot
  allTypes: string[]
  enabled: string[]
}> {
  if (USE_BACKEND) return backendGet('/modules')
  return { schema: clone(schema), allTypes: [...ALL_TYPES], enabled: getEnabledTypesLocal() }
}

/** 设置某模块启用/停用（平台端） */
export async function setModuleEnabled(type: string, enabled: boolean): Promise<string[]> {
  if (!ALL_TYPES.includes(type)) throw new Error(`未知模块类型: ${type}`)
  if (USE_BACKEND) return backendPost('/modules/enabled', { type, enabled })
  const cur = getEnabledTypesLocal()
  const next = enabled ? Array.from(new Set([...cur, type])) : cur.filter((t) => t !== type)
  lsSet(K.enabled, next)
  return next
}

/** 导出「仅启用模块」的 Schema JSON（供 AI 组站读取） */
export function exportEnabledSchema(enabled: string[]): Record<string, any> {
  const modules: Record<string, ModuleDef> = {}
  for (const t of enabled) if (schema.modules[t]) modules[t] = clone(schema.modules[t])
  return {
    version: schema.version,
    enums: clone(schema.enums),
    global: clone(schema.global),
    modules,
    attribution: schema.attribution,
  }
}

/** 校验外部（AI 生成）页面 JSON 的基本结构 */
export function validatePageJson(input: any): { ok: true; data: PageData } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') return { ok: false, error: '顶层必须是 JSON 对象' }
  if (!Array.isArray(input.blocks)) return { ok: false, error: '缺少 blocks 数组' }
  for (const b of input.blocks) {
    if (!b || typeof b !== 'object') return { ok: false, error: 'blocks 中存在非对象元素' }
    if (typeof b.type !== 'string' || !b.type) return { ok: false, error: '每个 block 必须有 type 字符串' }
    if (!b.settings || typeof b.settings !== 'object') b.settings = {}
    if (typeof b.visible !== 'boolean') b.visible = true
    if (!b.id) b.id = `${b.type}_${Math.random().toString(36).slice(2, 8)}`
  }
  const data: PageData = {
    pageKey: typeof input.pageKey === 'string' ? input.pageKey : 'home',
    global: pick(mergeGlobal(input.global), PAGE_KEYS_SEO),
    blocks: input.blocks,
  }
  return { ok: true, data }
}

/** 获取某页面默认模板的全新副本（供「载入默认模板」重置草稿用） */
export function getDefaultPage(pageKey = 'home'): PageData {
  const seed = seedPage(pageKey)
  seed.global = effectiveGlobal(seed.global)
  return seed
}

/** 依据 Schema 为某模块生成默认 settings（新增模块时用） */
export function makeDefaultSettings(type: string): Record<string, any> {
  const def = schema.modules[type]
  if (!def) return {}
  return fillDefaults(def.fields)
}

function fillDefaults(fields: FieldDef[]): Record<string, any> {
  const out: Record<string, any> = {}
  for (const f of fields) {
    if (f.default !== undefined) out[f.key] = clone(f.default)
    else if (f.type === 'array' || f.type === 'stringArray') out[f.key] = []
    else if (f.type === 'boolean') out[f.key] = false
    else out[f.key] = ''
  }
  return out
}

async function backendGet(path: string): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`)
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`)
  return res.json()
}
async function backendPost(path: string, body?: any): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`)
  return res.json()
}

function getEnabledTypesLocal(): string[] {
  const saved = lsGet<string[] | null>(K.enabled, null)
  if (saved === null) return [...ALL_TYPES]
  return saved.filter((t) => ALL_TYPES.includes(t))
}
