const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Логирование каждого запроса
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// Раздача статики из папки public
app.use(express.static(path.join(__dirname, 'public')));

// Главная
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// О себе
app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'about.html'));
});

// API калькулятора
app.get('/api/calc', (req, res) => {
  const { a, b, op } = req.query;

  const numA = parseFloat(a);
  const numB = parseFloat(b);
  const allowedOps = ['+', '-', '*', '/'];

  if (isNaN(numA) || isNaN(numB) || !allowedOps.includes(op)) {
    return res.status(400).json({
      error: 'Некорректные параметры: a и b должны быть числами, op — одно из +, -, *, /'
    });
  }

  if (op === '/' && numB === 0) {
    return res.status(400).json({ error: 'Деление на ноль' });
  }

  let result;
  switch (op) {
    case '+': result = numA + numB; break;
    case '-': result = numA - numB; break;
    case '*': result = numA * numB; break;
    case '/': result = numA / numB; break;
  }

  const expression = `${numA}${op}${numB}`;

  res.json({
    result,
    expression,
    error: null
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});