<template>
  <div class="notes">
    <div class="page-header">
      <div class="header-left">
        <p class="page-kicker">Notes</p>
        <h1 class="page-title">笔记管理</h1>
      </div>
      <div class="header-right">
        <div class="search-wrapper">
          <input 
            v-model="searchQuery"
            placeholder="搜索笔记..."
            class="search-input"
            @keyup.enter="searchNotes"
          />
          <span class="search-icon">⌕</span>
        </div>
        <button class="create-btn" @click="showCreateDialog">
          <span class="btn-icon">＋</span>
          <span class="btn-text">新建笔记</span>
        </button>
      </div>
    </div>

    <div class="notes-content">
      <div v-if="notes.length === 0 && !loading" class="empty-state">
        <div class="empty-mark">◇</div>
        <p class="empty-text">暂无笔记</p>
      </div>
      <div v-else class="notes-grid">
        <div 
          class="note-card"
          v-for="note in notes"
          :key="note.id"
          @click="editNote(note)"
        >
          <div class="note-card-inner">
            <div class="note-header">
              <h3 class="note-title">{{ note.title }}</h3>
              <div class="note-actions">
                <button class="action-btn" @click.stop="editNote(note)">✎</button>
                <button class="action-btn danger" @click.stop="deleteNote(note.id)">✕</button>
              </div>
            </div>
            <div class="note-preview" v-html="notePreview(note)"></div>
            <div class="note-footer">
              <div class="note-tags" v-if="note.tags && note.tags.length">
                <span v-for="(tag, i) in note.tags" :key="i" class="note-tag">{{ tag }}</span>
              </div>
              <div class="note-date">{{ formatDate(note.updated_at) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="dialogVisible" class="dialog-overlay" @click.self="dialogVisible = false">
      <div class="dialog">
        <div class="dialog-header">
          <h2 class="dialog-title">{{ editingNote ? '编辑笔记' : '新建笔记' }}</h2>
          <button class="dialog-close" @click="dialogVisible = false">✕</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label class="form-label">标题</label>
            <input v-model="form.title" class="form-input" placeholder="请输入笔记标题" />
          </div>
          <div class="form-group">
            <label class="form-label">标签</label>
            <input v-model="tagsInput" class="form-input" placeholder="用逗号分隔多个标签" />
          </div>
          <div class="form-group">
            <label class="form-label">内容</label>
            <textarea 
              v-model="form.markdown" 
              class="form-textarea"
              placeholder="支持 Markdown 格式..."
              rows="12"
            ></textarea>
          </div>
          <div class="form-group" v-if="form.markdown">
            <label class="form-label">预览</label>
            <div class="markdown-preview" v-html="marked.parse(form.markdown || '')"></div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn-secondary" @click="dialogVisible = false">取消</button>
          <button class="btn-primary" @click="saveNote" :disabled="saving">
            {{ saving ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { marked } from 'marked'

const route = useRoute()
const router = useRouter()
const notes = ref([])
const allTags = ref([])
const searchQuery = ref('')
const dialogVisible = ref(false)
const editingNote = ref(null)
const saving = ref(false)
const loading = ref(false)
const tagsInput = ref('')

const form = ref({
  title: '',
  content: '',
  markdown: '',
  tags: []
})

async function loadNotes() {
  loading.value = true
  try {
    const res = await axios.get('/api/notes')
    notes.value = res.data
  } catch (error) {
    ElMessage.error('加载笔记失败')
  } finally {
    loading.value = false
  }
}

async function loadTags() {
  try {
    const res = await axios.get('/api/tags')
    allTags.value = res.data
  } catch (error) {
    console.error('加载标签失败:', error)
  }
}

async function searchNotes() {
  if (!searchQuery.value) {
    loadNotes()
    return
  }
  try {
    const res = await axios.get(`/api/notes/search/${searchQuery.value}`)
    notes.value = res.data
  } catch (error) {
    ElMessage.error('搜索失败')
  }
}

function showCreateDialog() {
  editingNote.value = null
  form.value = { title: '', content: '', markdown: '', tags: [] }
  tagsInput.value = ''
  dialogVisible.value = true
}

function editNote(note) {
  editingNote.value = note
  form.value = {
    title: note.title,
    content: note.content || '',
    markdown: note.markdown || '',
    tags: note.tags || []
  }
  tagsInput.value = (note.tags || []).join(', ')
  dialogVisible.value = true
}

async function saveNote() {
  if (!form.value.title) {
    ElMessage.warning('请输入标题')
    return
  }
  
  form.value.tags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t)
  
  saving.value = true
  try {
    if (editingNote.value) {
      await axios.put(`/api/notes/${editingNote.value.id}`, form.value)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/notes', form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadNotes()
    loadTags()
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

async function deleteNote(id) {
  try {
    await ElMessageBox.confirm('确定要删除这个笔记吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await axios.delete(`/api/notes/${id}`)
    ElMessage.success('删除成功')
    loadNotes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

function notePreview(note) {
  const content = note.markdown || note.content || ''
  const preview = content.substring(0, 120)
  return marked.parse(preview) + (content.length > 120 ? '...' : '')
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { 
    year: 'numeric',
    month: 'short', 
    day: 'numeric'
  })
}

onMounted(() => {
  loadNotes()
  loadTags()
})

onActivated(() => {
  loadNotes()
  loadTags()
})
</script>

<style scoped>
.notes {
  position: relative;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 56px;
}

.header-left {
  flex: 1;
}

.page-kicker {
  font-size: 13px;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: var(--color-gold);
  margin-bottom: 12px;
}

.page-title {
  font-size: 42px;
  font-weight: 400;
  color: var(--color-charcoal);
  letter-spacing: 2px;
  font-family: 'Georgia', serif;
}

.header-right {
  display: flex;
  gap: 20px;
  align-items: center;
}

.search-wrapper {
  position: relative;
}

.search-input {
  width: 280px;
  padding: 12px 40px 12px 16px;
  border: 1px solid var(--color-dust);
  background: var(--color-cream);
  font-size: 14px;
  font-family: 'Georgia', serif;
  outline: none;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: var(--color-gold);
}

.search-icon {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-sand);
  font-size: 16px;
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: var(--color-charcoal);
  color: var(--color-cream);
  border: none;
  font-size: 14px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.create-btn:hover {
  background: var(--color-black);
  transform: translateY(-2px);
}

.btn-icon {
  font-size: 18px;
  line-height: 1;
}

.notes-content {
  animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.empty-state {
  text-align: center;
  padding: 100px 0;
}

.empty-mark {
  font-size: 48px;
  color: var(--color-dust);
  margin-bottom: 20px;
}

.empty-text {
  font-size: 16px;
  color: var(--color-sand);
  font-style: italic;
  letter-spacing: 1px;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
}

.note-card {
  background: var(--color-ivory);
  border: 1px solid rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.note-card::before {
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

.note-card:hover::before {
  transform: scaleX(1);
}

.note-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.08);
}

.note-card-inner {
  padding: 28px;
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.note-title {
  font-size: 20px;
  font-weight: 400;
  color: var(--color-charcoal);
  line-height: 1.4;
  margin: 0;
  flex: 1;
  padding-right: 16px;
  font-family: 'Georgia', serif;
}

.note-actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.note-card:hover .note-actions {
  opacity: 1;
}

.action-btn {
  width: 28px;
  height: 28px;
  border: 1px solid var(--color-dust);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 12px;
}

.action-btn:hover {
  border-color: var(--color-charcoal);
  background: var(--color-charcoal);
  color: var(--color-cream);
}

.action-btn.danger:hover {
  border-color: var(--color-slate);
  background: var(--color-slate);
}

.note-preview {
  font-size: 14px;
  color: var(--color-stone);
  line-height: 1.7;
  margin-bottom: 20px;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 96px;
}

.note-preview :deep(*) {
  margin: 0;
  padding: 0;
  font-size: inherit;
  color: inherit;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--color-dust);
}

.note-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.note-tag {
  font-size: 11px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-stone);
  padding: 4px 10px;
  border: 1px solid var(--color-dust);
}

.note-date {
  font-size: 12px;
  color: var(--color-sand);
  letter-spacing: 1px;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.dialog {
  background: var(--color-cream);
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32px 40px 24px;
  border-bottom: 1px solid var(--color-dust);
}

.dialog-title {
  font-size: 24px;
  font-weight: 400;
  color: var(--color-charcoal);
  letter-spacing: 1px;
  margin: 0;
  font-family: 'Georgia', serif;
}

.dialog-close {
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-dust);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
}

.dialog-close:hover {
  border-color: var(--color-charcoal);
  background: var(--color-charcoal);
  color: var(--color-cream);
}

.dialog-body {
  padding: 32px 40px;
}

.form-group {
  margin-bottom: 28px;
}

.form-label {
  display: block;
  font-size: 13px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-stone);
  margin-bottom: 10px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--color-dust);
  background: var(--color-ivory);
  font-size: 15px;
  font-family: 'Georgia', serif;
  outline: none;
  transition: all 0.3s ease;
  color: var(--color-charcoal);
}

.form-input:focus,
.form-textarea:focus {
  border-color: var(--color-gold);
}

.form-textarea {
  resize: vertical;
  line-height: 1.7;
}

.markdown-preview {
  background: var(--color-ivory);
  border: 1px solid var(--color-dust);
  padding: 20px;
  min-height: 100px;
}

.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3) {
  margin: 16px 0 10px;
  color: var(--color-charcoal);
  font-weight: 400;
  font-family: 'Georgia', serif;
}

.markdown-preview :deep(p) {
  margin: 10px 0;
  color: var(--color-stone);
  line-height: 1.8;
}

.markdown-preview :deep(code) {
  background: var(--color-dust);
  padding: 2px 8px;
  font-size: 0.9em;
}

.markdown-preview :deep(pre) {
  background: var(--color-slate);
  color: var(--color-cream);
  padding: 16px;
  overflow-x: auto;
  margin: 14px 0;
}

.markdown-preview :deep(pre code) {
  background: none;
  padding: 0;
}

.dialog-footer {
  padding: 24px 40px 32px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  border-top: 1px solid var(--color-dust);
}

.btn-secondary,
.btn-primary {
  padding: 12px 32px;
  font-size: 14px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Georgia', serif;
}

.btn-secondary {
  border: 1px solid var(--color-dust);
  background: transparent;
  color: var(--color-stone);
}

.btn-secondary:hover {
  border-color: var(--color-charcoal);
  color: var(--color-charcoal);
}

.btn-primary {
  border: 1px solid var(--color-charcoal);
  background: var(--color-charcoal);
  color: var(--color-cream);
}

.btn-primary:hover:not(:disabled) {
  background: var(--color-black);
  border-color: var(--color-black);
  transform: translateY(-2px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
