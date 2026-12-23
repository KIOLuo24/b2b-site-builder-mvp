<template>
  <div id="app">
    <nav class="top-nav">
      <span class="top-nav-brand">建站装修 MVP</span>
      <router-link to="/platform" active-class="active">平台端 · 模块注册</router-link>
      <router-link to="/merchant" active-class="active">商家端 · 页面装修</router-link>
      <router-link to="/site" active-class="active">用户端 · 发布站点</router-link>
    </nav>
    <router-view />
  </div>
</template>

<style scoped>
.top-nav { display: flex; align-items: center; gap: 18px; padding: 8px 16px; background: #020617; color: #cbd5e1; font-size: .84rem; }
.top-nav-brand { font-weight: 700; color: #fff; margin-right: auto; }
.top-nav a { color: #94a3b8; text-decoration: none; padding: 4px 8px; border-radius: 4px; }
.top-nav a.active { background: #0b5cad; color: #fff; }
.top-nav a:hover { color: #fff; }
</style>
