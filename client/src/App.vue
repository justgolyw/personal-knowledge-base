<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-content">
        <div class="logo-mark">
          <span class="logo-symbol">知</span>
        </div>
        <div class="header-nav">
          <router-link to="/" class="nav-link" :class="{ active: activeMenu === '/' }">
            <span class="nav-text">首页</span>
            <span class="nav-underline"></span>
          </router-link>
          <router-link to="/notes" class="nav-link" :class="{ active: activeMenu === '/notes' }">
            <span class="nav-text">笔记</span>
            <span class="nav-underline"></span>
          </router-link>
          <router-link to="/files" class="nav-link" :class="{ active: activeMenu === '/files' }">
            <span class="nav-text">资料</span>
            <span class="nav-underline"></span>
          </router-link>
        </div>
        <div class="header-indicator">
          <span class="indicator-dot"></span>
        </div>
      </div>
    </header>
    <main class="app-main">
      <div class="main-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeMenu = computed(() => route.path)
</script>

<style>
:root {
  --color-black: #0a0a0a;
  --color-charcoal: #1a1a1a;
  --color-slate: #2d2d2d;
  --color-graphite: #404040;
  --color-stone: #737373;
  --color-sand: #a3a3a3;
  --color-dust: #d4d4d4;
  --color-ivory: #f5f5f0;
  --color-cream: #fafaf8;
  --color-gold: #c9a962;
  --color-gold-light: #d4b978;
  --color-gold-dark: #b8943a;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  font-family: 'Georgia', 'Times New Roman', serif;
  background: var(--color-cream);
  color: var(--color-charcoal);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.app-header {
  background: var(--color-cream);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  padding: 0 80px;
  height: 88px;
  display: flex;
  align-items: center;
  position: relative;
  z-index: 100;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.logo-mark {
  width: 48px;
  height: 48px;
  border: 2px solid var(--color-charcoal);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.logo-mark:hover {
  background: var(--color-charcoal);
}

.logo-mark:hover .logo-symbol {
  color: var(--color-cream);
}

.logo-symbol {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--color-charcoal);
  transition: color 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: 'Georgia', serif;
}

.header-nav {
  display: flex;
  gap: 56px;
  position: relative;
}

.nav-link {
  position: relative;
  text-decoration: none;
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.nav-text {
  font-size: 15px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--color-stone);
  font-weight: 400;
  transition: color 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-link:hover .nav-text,
.nav-link.active .nav-text {
  color: var(--color-charcoal);
}

.nav-underline {
  width: 0;
  height: 1px;
  background: var(--color-gold);
  margin-top: 6px;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-link:hover .nav-underline,
.nav-link.active .nav-underline {
  width: 100%;
}

.header-indicator {
  width: 48px;
  display: flex;
  justify-content: flex-end;
}

.indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-gold);
  animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

.app-main {
  flex: 1;
  padding: 64px 80px;
  overflow-y: auto;
  position: relative;
}

.app-main::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 20%, rgba(201, 169, 98, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(0, 0, 0, 0.02) 0%, transparent 50%);
  pointer-events: none;
  z-index: 0;
}

.app-main::-webkit-scrollbar {
  width: 4px;
}

.app-main::-webkit-scrollbar-track {
  background: transparent;
}

.app-main::-webkit-scrollbar-thumb {
  background: var(--color-dust);
  border-radius: 2px;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
