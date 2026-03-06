<template>
  <div class="home">
    <div class="hero-section">
      <div class="hero-content">
        <p class="hero-kicker">Knowledge Base</p>
        <h1 class="hero-title">个人知识库</h1>
        <p class="hero-subtitle">记录思想，整理知识，沉淀智慧</p>
      </div>
      <div class="hero-divider">
        <span class="divider-line"></span>
        <span class="divider-dot"></span>
        <span class="divider-line"></span>
      </div>
    </div>

    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-item" v-for="(stat, index) in statItems" :key="index">
          <div class="stat-number">{{ stats[stat.key] }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-line"></div>
        </div>
      </div>
    </div>

    <div class="content-section">
      <div class="content-grid">
        <div class="notes-column">
          <div class="section-header">
            <h2 class="section-title">最近笔记</h2>
            <router-link to="/notes" class="section-link">
              查看全部
              <span class="link-arrow">→</span>
            </router-link>
          </div>
          <div class="notes-list">
            <div v-if="recentNotes.length === 0" class="empty-state">
              暂无笔记
            </div>
            <div 
              v-for="note in recentNotes" 
              :key="note.id"
              class="note-item"
              @click="openNote(note.id)"
            >
              <div class="note-meta">
                <span class="note-date">{{ formatDate(note.updated_at) }}</span>
              </div>
              <h3 class="note-title">{{ note.title }}</h3>
              <div class="note-preview" v-html="notePreview(note)"></div>
              <div class="note-tags" v-if="note.tags && note.tags.length">
                <span v-for="(tag, i) in note.tags" :key="i" class="note-tag">{{ tag }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="actions-column">
          <div class="action-card" @click="createNote">
            <div class="action-icon">
              <span class="icon-symbol">✦</span>
            </div>
            <h3 class="action-title">新建笔记</h3>
            <p class="action-desc">记录你的想法与思考</p>
          </div>
          <div class="action-card" @click="$router.push('/files')">
            <div class="action-icon">
              <span class="icon-symbol">◇</span>
            </div>
            <h3 class="action-title">上传资料</h3>
            <p class="action-desc">管理你的文件与文档</p>
          </div>
          
          <div class="philosophy-card">
            <div class="philosophy-mark">"</div>
            <p class="philosophy-text">
              知识不是力量，<br>
              整理好的知识才是。
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { marked } from 'marked'

const router = useRouter()
const stats = ref({ notes: 0, tags: 0, files: 0, recent: 0 })
const recentNotes = ref([])

const statItems = [
  { key: 'notes', label: '笔记' },
  { key: 'tags', label: '标签' },
  { key: 'files', label: '文件' },
  { key: 'recent', label: '今日' }
]

async function loadStats() {
  try {
    const [notesRes, tagsRes, filesRes] = await Promise.all([
      axios.get('/api/notes'),
      axios.get('/api/tags'),
      axios.get('/api/files')
    ])
    stats.value.notes = notesRes.data.length
    stats.value.tags = tagsRes.data.length
    stats.value.files = filesRes.data.length
    recentNotes.value = notesRes.data.slice(0, 4)
    const today = new Date().toDateString()
    stats.value.recent = notesRes.data.filter(n => 
      new Date(n.updated_at).toDateString() === today
    ).length
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { 
    year: 'numeric',
    month: 'long', 
    day: 'numeric'
  })
}

function openNote(id) {
  router.push(`/notes?id=${id}`)
}

function createNote() {
  router.push('/notes?action=new')
}

function notePreview(note) {
  const content = note.markdown || note.content || ''
  const preview = content.substring(0, 80)
  return marked.parse(preview) + (content.length > 80 ? '...' : '')
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.home {
  position: relative;
}

.hero-section {
  text-align: center;
  margin-bottom: 80px;
  padding-top: 20px;
}

.hero-content {
  animation: fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1);
}

.hero-kicker {
  font-size: 13px;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: var(--color-gold);
  margin-bottom: 16px;
  font-weight: 500;
}

.hero-title {
  font-size: 56px;
  font-weight: 400;
  color: var(--color-charcoal);
  margin-bottom: 16px;
  letter-spacing: 4px;
  font-family: 'Georgia', serif;
}

.hero-subtitle {
  font-size: 16px;
  color: var(--color-stone);
  font-style: italic;
  letter-spacing: 1px;
}

.hero-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 48px;
}

.divider-line {
  width: 60px;
  height: 1px;
  background: var(--color-dust);
}

.divider-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-gold);
}

.stats-section {
  margin-bottom: 80px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
  padding: 0 60px;
}

.stat-item {
  text-align: center;
  position: relative;
  animation: fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1);
  animation-fill-mode: both;
}

.stat-item:nth-child(1) { animation-delay: 0.1s; }
.stat-item:nth-child(2) { animation-delay: 0.2s; }
.stat-item:nth-child(3) { animation-delay: 0.3s; }
.stat-item:nth-child(4) { animation-delay: 0.4s; }

.stat-number {
  font-size: 48px;
  font-weight: 300;
  color: var(--color-charcoal);
  line-height: 1;
  margin-bottom: 8px;
  font-family: 'Georgia', serif;
}

.stat-label {
  font-size: 13px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--color-stone);
  margin-bottom: 16px;
}

.stat-line {
  width: 24px;
  height: 1px;
  background: var(--color-gold);
  margin: 0 auto;
}

.content-section {
  animation: fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1);
  animation-delay: 0.5s;
  animation-fill-mode: both;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 60px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-dust);
}

.section-title {
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 2px;
  color: var(--color-charcoal);
  font-family: 'Georgia', serif;
}

.section-link {
  font-size: 13px;
  letter-spacing: 1px;
  color: var(--color-stone);
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: color 0.3s ease;
  cursor: pointer;
}

.section-link:hover {
  color: var(--color-gold);
}

.link-arrow {
  transition: transform 0.3s ease;
}

.section-link:hover .link-arrow {
  transform: translateX(4px);
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.empty-state {
  text-align: center;
  padding: 60px 0;
  color: var(--color-sand);
  font-style: italic;
  letter-spacing: 1px;
}

.note-item {
  padding: 28px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.note-item::before {
  content: '';
  position: absolute;
  left: -20px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: var(--color-gold);
  transition: height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.note-item:hover::before {
  height: 60%;
}

.note-item:hover {
  padding-left: 12px;
}

.note-meta {
  margin-bottom: 12px;
}

.note-date {
  font-size: 12px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-sand);
}

.note-title {
  font-size: 20px;
  font-weight: 400;
  color: var(--color-charcoal);
  margin-bottom: 10px;
  line-height: 1.4;
  font-family: 'Georgia', serif;
}

.note-preview {
  font-size: 14px;
  color: var(--color-stone);
  line-height: 1.7;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-preview :deep(*) {
  margin: 0;
  padding: 0;
  font-size: inherit;
  color: inherit;
}

.note-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.note-tag {
  font-size: 11px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-stone);
  padding: 4px 10px;
  border: 1px solid var(--color-dust);
  border-radius: 2px;
}

.action-card {
  background: var(--color-ivory);
  border: 1px solid rgba(0, 0, 0, 0.06);
  padding: 36px;
  margin-bottom: 24px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.action-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--color-gold);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.action-card:hover::before {
  transform: scaleX(1);
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
}

.action-icon {
  width: 48px;
  height: 48px;
  border: 1px solid var(--color-charcoal);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.action-card:hover .action-icon {
  background: var(--color-charcoal);
}

.action-card:hover .icon-symbol {
  color: var(--color-cream);
}

.icon-symbol {
  font-size: 20px;
  color: var(--color-charcoal);
  transition: color 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.action-title {
  font-size: 18px;
  font-weight: 400;
  color: var(--color-charcoal);
  margin-bottom: 8px;
  letter-spacing: 1px;
  font-family: 'Georgia', serif;
}

.action-desc {
  font-size: 14px;
  color: var(--color-stone);
  line-height: 1.6;
}

.philosophy-card {
  background: var(--color-charcoal);
  padding: 40px 36px;
  position: relative;
  overflow: hidden;
}

.philosophy-mark {
  font-size: 72px;
  color: var(--color-gold);
  font-family: 'Georgia', serif;
  line-height: 1;
  opacity: 0.6;
  position: absolute;
  top: 12px;
  left: 24px;
}

.philosophy-text {
  font-size: 16px;
  color: var(--color-cream);
  line-height: 2;
  font-style: italic;
  letter-spacing: 1px;
  position: relative;
  z-index: 1;
  padding-top: 20px;
  font-family: 'Georgia', serif;
}
</style>
