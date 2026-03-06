const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../database');

const db = getDb();
const uploadDir = path.join(__dirname, '../../uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// 获取所有文件
router.get('/', (req, res) => {
  db.all('SELECT * FROM files ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// 上传文件
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: '没有上传文件' });
    return;
  }
  const { filename, originalname, mimetype, size, path: filePath } = req.file;
  const sql = 'INSERT INTO files (filename, original_name, mime_type, size, path) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [filename, originalname, mimetype, size, filePath], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      id: this.lastID,
      filename,
      original_name: originalname,
      mime_type: mimetype,
      size,
      path: `/uploads/${filename}`
    });
  });
});

// 删除文件
router.delete('/:id', (req, res) => {
  db.get('SELECT * FROM files WHERE id = ?', [req.params.id], (err, file) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!file) {
      res.status(404).json({ error: '文件不存在' });
      return;
    }
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    db.run('DELETE FROM files WHERE id = ?', [req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: '删除成功' });
    });
  });
});

module.exports = router;
