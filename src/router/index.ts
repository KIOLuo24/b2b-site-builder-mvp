import { createRouter, createWebHashHistory } from 'vue-router'
import ModuleRegistry from '../views/platform/ModuleRegistry.vue'
import PageEditor from '../views/merchant/PageEditor.vue'
import SitePage from '../views/site/SitePage.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/merchant' },
    { path: '/platform', name: 'platform', component: ModuleRegistry, meta: { title: '平台端' } },
    { path: '/merchant', name: 'merchant', component: PageEditor, meta: { title: '商家端' } },
    { path: '/site', name: 'site', component: SitePage, meta: { title: '用户端' } },
    { path: '/site/:pageKey', name: 'site-page', component: SitePage, meta: { title: '用户端' } },
  ],
})
