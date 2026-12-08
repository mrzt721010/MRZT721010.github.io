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
  const tokens = /<!--.*?-->|<[^>]*>|&(?:#\d+|#x[\da-f]+|[a-z][\da-z]*);|./giu;
  const activeLine = document.createElement('span');
  terminal.append(activeLine);

  let budget = 0;
  let index = 0;
  let offset = 0;
  showAll.hidden = false;
  const timer = setInterval(() => {
    budget += 4;

    while (budget >= lines[index].length + 1) {
      const completedLine = lines[index];
      budget -= completedLine.length + 1;
      index += 1;
      if (index === lines.length) {
        activeLine.outerHTML = completedLine;
        stop();
        return;
      }
      activeLine.insertAdjacentHTML('beforebegin', completedLine + '\n');
      offset = 0;
    }

    // Keep tags and entities whole while revealing the current line.
    const line = lines[index];
    tokens.lastIndex = offset;
    let token;
    while ((token = tokens.exec(line)) && tokens.lastIndex <= budget) {
      offset = tokens.lastIndex;
    }
    const visibleLine = line.slice(0, offset);
    if (activeLine.dataset.source !== visibleLine) {
      activeLine.innerHTML = visibleLine;
      activeLine.dataset.source = visibleLine;
    }
  }, 30);

  function stop() {
    clearInterval(timer);
    showAll.hidden = true;
    showAll.removeEventListener('click', finish);
    window.removeEventListener('keydown', skipOnEscape);
  }

  function finish() {
    activeLine.outerHTML = lines.slice(index).join('\n');
    stop();
  }

  function skipOnEscape(event) {
    if (event.key === 'Escape') finish();
  }

  showAll.addEventListener('click', finish);
  window.addEventListener('keydown', skipOnEscape);
}

loadTranscript();
