const terminal = document.querySelector('#console');
const showAll = document.querySelector('#show-all');

async function loadTranscript() {
  let transcript;
  try {
    const response = await fetch('MRZT.txt');
    if (!response.ok) throw new Error('Transcript unavailable');
    transcript = (await response.text()).trimEnd();
  } catch {
    terminal.textContent = 'Could not load the transcript. Refresh to try again.';
    return;
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    terminal.innerHTML = transcript;
    return;
  }

  const lines = transcript.split(/\r?\n/);
  let index = 0;
  showAll.hidden = false;
  const timer = setInterval(() => {
    terminal.insertAdjacentHTML('beforeend', lines[index] + '\n');
    index += 1;
    if (index === lines.length) finish();
  }, 50);

  function finish() {
    clearInterval(timer);
    showAll.hidden = true;
    showAll.removeEventListener('click', finish);
    window.removeEventListener('keydown', skipOnEscape);
    if (index < lines.length) {
      terminal.insertAdjacentHTML('beforeend', lines.slice(index).join('\n'));
    }
  }

  function skipOnEscape(event) {
    if (event.key === 'Escape') finish();
  }

  showAll.addEventListener('click', finish);
  window.addEventListener('keydown', skipOnEscape);
}

loadTranscript();
