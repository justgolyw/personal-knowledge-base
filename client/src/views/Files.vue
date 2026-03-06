<template>
  <div class="files">
    <div class="page-header">
      <div class="header-left">
        <p class="page-kicker">Files</p>
        <h1 class="page-title">资料管理</h1>
      </div>
      <div class="header-right">
        <el-upload
          ref="uploadRef"
          :action="uploadUrl"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :show-file-list="false"
          :before-upload="beforeUpload"
        >
          <button class="upload-btn">
            <span class="btn-icon">↑</span>
            <span class="btn-text">上传文件</span>
          </button>
        </el-upload>
      </div>
    </div>

    <div class="files-content">
      <div v-if="files.length === 0 && !loading" class="empty-state">
        <div class="empty-mark">◇</div>
        <p class="empty-text">暂无文件</p>
      </div>
      <div v-else class="files-list">
        <div 
          class="file-item"
          v-for="file in files"
          :key="file.id"
        >
          <div class="file-icon" :style="{ background: getFileIconBg(file.mime_type) }">
            <span class="icon-symbol">{{ getFileIcon(file.mime_type) }}</span>
          </div>
          <div class="file-info">
            <div class="file-name">{{ file.original_name }}</div>
            <div class="file-meta">
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
              <span class="file-separator">·</span>
              <span class="file-date">{{ formatDate(file.created_at) }}</span>
            </div>
          </div>
          <div class="file-actions">
            <button class="action-btn" @click="downloadFile(file)">↓</button>
            <button class="action-btn danger" @click="deleteFile(file.id)">✕</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const files = ref([])
const loading = ref(false)
const uploadUrl = '/api/files'

function getFileIcon(mimeType) {
  if (mimeType.startsWith('image/')) return '▣'
  else if (mimeType.startsWith('video/')) return '▷'
  else if (mimeType.startsWith('audio/')) return '◯'
  else if (mimeType.includes('pdf')) return '❏'
  else if (mimeType.includes('zip') || mimeType.includes('rar')) return '▢'
  return '▢'
}

function getFileIconBg(mimeType) {
  if (mimeType.startsWith('image/')) return 'var(--color-gold)'
  else if (mimeType.startsWith('video/')) return 'var(--color-charcoal)'
  else if (mimeType.startsWith('audio/')) return 'var(--color-slate)'
  else if (mimeType.includes('pdf')) return 'var(--color-stone)'
  return 'var(--color-sand)'
}

async function loadFiles() {
  loading.value = true
  try {
    const res = await axios.get('/api/files')
    files.value = res.data
  } catch (error) {
    ElMessage.error('加载文件列表失败')
  } finally {
    loading.value = false
  }
}

function beforeUpload(file) {
  const isLt50M = file.size / 1024 / 1024 < 50
  if (!isLt50M) {
    ElMessage.error('上传文件大小不能超过 50MB!')
    return false
  }
  return true
}

function handleUploadSuccess(response) {
  ElMessage.success('上传成功')
  loadFiles()
}

function handleUploadError() {
  ElMessage.error('上传失败')
}

function downloadFile(file) {
  window.open(file.path, '_blank')
}

async function deleteFile(id) {
  try {
    await ElMessageBox.confirm('确定要删除这个文件吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await axios.delete(`/api/files/${id}`)
    ElMessage.success('删除成功')
    loadFiles()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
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
  loadFiles()
})
</script>

<style scoped>
.files {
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

.upload-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: var(--color-charcoal);
  color: var(--color-cream);
  border: 1px solid var(--color-charcoal);
  font-size: 14px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Georgia', serif;
}

.upload-btn:hover {
  background: var(--color-black);
  border-color: var(--color-black);
  transform: translateY(-2px);
}

.btn-icon {
  font-size: 16px;
  line-height: 1;
}

.files-content {
  animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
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

.files-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  position: relative;
}

.file-item::before {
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

.file-item:hover::before {
  height: 60%;
}

.file-item:hover {
  padding-left: 12px;
}

.file-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--color-cream);
  transition: transform 0.3s ease;
}

.file-item:hover .file-icon {
  transform: scale(1.1);
}

.icon-symbol {
  font-size: 20px;
  line-height: 1;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-size: 17px;
  color: var(--color-charcoal);
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: 'Georgia', serif;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-sand);
}

.file-size {
  color: var(--color-gold);
  font-weight: 500;
}

.file-separator {
  color: var(--color-dust);
}

.file-actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.file-item:hover .file-actions {
  opacity: 1;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-dust);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: var(--color-stone);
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
</style>
