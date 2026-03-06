const express = require('express');
const router = express.Router();
const { getDb } = require('../database');

const db = getDb();

// 获取所有笔记
router.get('/', (req, res) => {
  const sql = `
    SELECT n.*, 
           GROUP_CONCAT(t.name) as tags,
           GROUP_CONCAT(t.color) as tag_colors
    FROM notes n
    LEFT JOIN note_tags nt ON n.id = nt.note_id
    LEFT JOIN tags t ON nt.tag_id = t.id
    GROUP BY n.id
    ORDER BY n.updated_at DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows.map(row => ({
      ...row,
      tags: row.tags ? row.tags.split(',') : [],
      tag_colors: row.tag_colors ? row.tag_colors.split(',') : []
    })));
  });
});

// 获取单个笔记
router.get('/:id', (req, res) => {
  const sql = `
    SELECT n.*, 
           GROUP_CONCAT(t.name) as tags,
           GROUP_CONCAT(t.color) as tag_colors
    FROM notes n
    LEFT JOIN note_tags nt ON n.id = nt.note_id
    LEFT JOIN tags t ON nt.tag_id = t.id
    WHERE n.id = ?
    GROUP BY n.id
  `;
  db.get(sql, [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: '笔记不存在' });
      return;
    }
    res.json({
      ...row,
      tags: row.tags ? row.tags.split(',') : [],
      tag_colors: row.tag_colors ? row.tag_colors.split(',') : []
    });
  });
});

// 创建笔记
router.post('/', (req, res) => {
  const { title, content, markdown, tags } = req.body;
  const sql = 'INSERT INTO notes (title, content, markdown) VALUES (?, ?, ?)';
  db.run(sql, [title, content || '', markdown || ''], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const noteId = this.lastID;
    if (tags && tags.length > 0) {
      addTagsToNote(noteId, tags, () => {
        res.json({ id: noteId, title, content, markdown });
      });
    } else {
      res.json({ id: noteId, title, content, markdown });
    }
  });
});

// 更新笔记
router.put('/:id', (req, res) => {
  const { title, content, markdown, tags } = req.body;
  const sql = 'UPDATE notes SET title = ?, content = ?, markdown = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  db.run(sql, [title, content || '', markdown || '', req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (tags !== undefined) {
      db.run('DELETE FROM note_tags WHERE note_id = ?', [req.params.id], () => {
        if (tags.length > 0) {
          addTagsToNote(req.params.id, tags, () => {
            res.json({ id: req.params.id, title, content, markdown });
          });
        } else {
          res.json({ id: req.params.id, title, content, markdown });
        }
      });
    } else {
      res.json({ id: req.params.id, title, content, markdown });
    }
  });
});

// 删除笔记
router.delete('/:id', (req, res) => {
  const sql = 'DELETE FROM notes WHERE id = ?';
  db.run(sql, [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: '删除成功' });
  });
});

// 搜索笔记
router.get('/search/:query', (req, res) => {
  const query = `%${req.params.query}%`;
  const sql = `
    SELECT n.*, 
           GROUP_CONCAT(t.name) as tags,
           GROUP_CONCAT(t.color) as tag_colors
    FROM notes n
    LEFT JOIN note_tags nt ON n.id = nt.note_id
    LEFT JOIN tags t ON nt.tag_id = t.id
    WHERE n.title LIKE ? OR n.content LIKE ? OR n.markdown LIKE ?
    GROUP BY n.id
    ORDER BY n.updated_at DESC
  `;
  db.all(sql, [query, query, query], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows.map(row => ({
      ...row,
      tags: row.tags ? row.tags.split(',') : [],
      tag_colors: row.tag_colors ? row.tag_colors.split(',') : []
    })));
  });
});

function addTagsToNote(noteId, tagNames, callback) {
  let completed = 0;
  tagNames.forEach((tagName, index) => {
    db.get('SELECT id FROM tags WHERE name = ?', [tagName], (err, tag) => {
      if (tag) {
        db.run('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)', [noteId, tag.id], () => {
          completed++;
          if (completed === tagNames.length) callback();
        });
      } else {
        db.run('INSERT INTO tags (name) VALUES (?)', [tagName], function(err) {
          const tagId = this.lastID;
          db.run('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)', [noteId, tagId], () => {
            completed++;
            if (completed === tagNames.length) callback();
          });
        });
      }
    });
  });
}

module.exports = router;
