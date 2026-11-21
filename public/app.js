// Регистрация Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('SW registered:', reg.scope))
      .catch(err => console.log('SW registration failed:', err));
  });
}

// Калькулятор
const form = document.getElementById('calcForm');
const resultDiv = document.getElementById('result');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const a = document.getElementById('a').value;
    const b = document.getElementById('b').value;
    const op = document.getElementById('op').value;

    const url = `/api/calc?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}&op=${encodeURIComponent(op)}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        resultDiv.className = 'result error';
        resultDiv.textContent = data.error || 'Ошибка';
        return;
      }

      resultDiv.className = 'result success';
      resultDiv.innerHTML = `
        <strong>${data.expression} = ${data.result}</strong><br>
        <small>error: ${data.error}</small>
      `;
    } catch (err) {
      resultDiv.className = 'result error';
      resultDiv.textContent = 'Ошибка сети или сервера';
    }
  });
}