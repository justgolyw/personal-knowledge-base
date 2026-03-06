const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 80;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../client/dist')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API 路由
app.use('/api/notes', require('./routes/notes'));
app.use('/api/files', require('./routes/files'));
app.use('/api/tags', require('./routes/tags'));

// 前端路由
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

// 初始化数据库
db.init();

app.listen(PORT, () => {
  console.log(`个人知识库运行在 http://localhost:${PORT}`);
});
