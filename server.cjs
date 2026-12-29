const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 7070;

app.use(cors());
app.use(express.json());

let notes = [
  { id: 1, content: 'Список дел на сегодня: полежать и покушать. Допустима вариативность дел - покушать и полежать.' },
  { id: 2, content: 'Я обязательно не забуду список того, что надо купить... а что надо-то?' },
];

app.get('/notes', (req, res) => {
  res.json(notes);
});

app.post('/notes', (req, res) => {
  const content = (req.body.content || '').trim();
  if (!content) return res.status(400).json({ error: 'Пустой текст' });

  const nextId = notes.reduce((max, n) => Math.max(max, n.id), 0) + 1;
  const note = { id: nextId, content };
  notes.push(note);
  res.status(201).json(note);
});

app.delete('/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = notes.length;
  notes = notes.filter((n) => n.id !== id);
  if (notes.length === before) return res.status(404).json({ error: 'Не найдено' });
  res.status(204).end();
});

app.listen(PORT, () => console.log(`Backend: http://localhost:${PORT}/notes`));
