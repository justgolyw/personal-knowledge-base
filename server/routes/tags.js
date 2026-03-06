const express = require('express');
const router = express.Router();
const { getDb } = require('../database');

const db = getDb();

// 获取所有标签
router.get('/', (req, res) => {
  db.all('SELECT * FROM tags ORDER BY name', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// 创建标签
router.post('/', (req, res) => {
  const { name, color } = req.body;
  const sql = 'INSERT INTO tags (name, color) VALUES (?, ?)';
  db.run(sql, [name, color || '#1890ff'], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, name, color: color || '#1890ff' });
  });
});

// 更新标签
router.put('/:id', (req, res) => {
  const { name, color } = req.body;
  const sql = 'UPDATE tags SET name = ?, color = ? WHERE id = ?';
  db.run(sql, [name, color, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: req.params.id, name, color });
  });
});

// 删除标签
router.delete('/:id', (req, res) => {
  const sql = 'DELETE FROM tags WHERE id = ?';
  db.run(sql, [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: '删除成功' });
  });
});

module.exports = router;
