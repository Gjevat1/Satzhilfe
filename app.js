// Satzhilfe V020 - kompaktes Layout
// Hinweis: Falls du deine bestehende app.js aus V019 behalten willst,
// kannst du sie einfach in diesen Ordner kopieren und die IDs abgleichen.
(function () {
  const inputText = document.getElementById('inputText');
  const charCounter = document.getElementById('charCounter');
  const statusBar = document.getElementById('statusBar');
  const pasteBtn = document.getElementById('pasteBtn');
  const undoBtn = document.getElementById('undoBtn');
  const clearTextBtn = document.getElementById('clearTextBtn');
  const resetAllBtn = document.getElementById('resetAllBtn');
  const toggleReplyBtn = document.getElementById('toggleReplyBtn');
  const replyBox = document.getElementById('replyBox');
  const replySourceText = document.getElementById('replySourceText');
  const extraInfoInput = document.getElementById('extraInfoInput');

  let lastText = '';

  function setStatus(msg) {
    statusBar.textContent = msg || '';
  }

  function updateCounter() {
    charCounter.textContent = inputText.value.length + ' / 5000 Zeichen';
  }

  inputText.addEventListener('input', () => {
    updateCounter();
  });

  pasteBtn.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        lastText = inputText.value;
        inputText.value = text.slice(0, 5000);
        updateCounter();
        setStatus('Aus Zwischenablage eingefügt.');
      }
    } catch (e) {
      setStatus('Einfügen nicht erlaubt – bitte direkt ins Textfeld einfügen.');
    }
  });

  undoBtn.addEventListener('click', () => {
    const current = inputText.value;
    inputText.value = lastText;
    lastText = current;
    updateCounter();
    setStatus('Rückgängig ausgeführt.');
  });

  clearTextBtn.addEventListener('click', () => {
    if (!inputText.value) return;
    lastText = inputText.value;
    inputText.value = '';
    updateCounter();
    setStatus('Text gelöscht.');
  });

  resetAllBtn.addEventListener('click', () => {
    lastText = inputText.value;
    inputText.value = '';
    extraInfoInput.value = '';
    replySourceText.value = '';
    replyBox.classList.remove('is-open');
    toggleReplyBtn.textContent = '▸ Beitrag beantworten';
    updateCounter();
    setStatus('Alles geleert.');
  });

  toggleReplyBtn.addEventListener('click', () => {
    const open = replyBox.classList.toggle('is-open');
    toggleReplyBtn.textContent = (open ? '▾ ' : '▸ ') + 'Beitrag beantworten';
  });

  ['fixBtn', 'rewriteBtn', 'translateBtn', 'micBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', () => {
        setStatus('Aktion "' + el.textContent.trim() + '" bereit – bitte mit deiner bestehenden API-Logik aus V019 verbinden.');
      });
    }
  });

  updateCounter();
})();
