/* =========================================================================
   MODALIDADE 1: ROLETA DAS LETRAS (SUPORTA INDIVIDUAL E EQUIPES + 15s)
   ========================================================================= */
function drawWheel() {
  const canvas = document.getElementById('wheelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const outerR = cx - 12;
  const sliceCount = WHEEL_SLICES.length;
  const arc = (Math.PI * 2) / sliceCount;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#eab308';
  ctx.fill();

  ctx.translate(cx, cy);
  ctx.rotate(State.wheelAngle - Math.PI / 2);

  for (let i = 0; i < sliceCount; i++) {
    const slice = WHEEL_SLICES[i];
    const startA = i * arc;
    const endA = startA + arc;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, outerR, startA, endA);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#fde047';
    ctx.stroke();

    ctx.save();
    ctx.rotate(startA + arc / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = slice.textColor;
    const lines = slice.label.split('\n');
    if (lines.length === 1) {
      ctx.font = '900 22px Montserrat, sans-serif';
      ctx.fillText(lines[0], outerR - 18, 8);
    } else {
      ctx.font = '800 12px Montserrat, sans-serif';
      ctx.fillText(lines[0], outerR - 16, -2);
      ctx.fillText(lines[1], outerR - 16, 12);
    }
    ctx.restore();
  }

  const hubGrad = ctx.createRadialGradient(-5, -5, 4, 0, 0, 32);
  hubGrad.addColorStop(0, '#fef9c3');
  hubGrad.addColorStop(0.5, '#facc15');
  hubGrad.addColorStop(1, '#a16207');
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fillStyle = hubGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.restore();
}

function loadRoundPuzzle() {
  stopTurnTimer();
  State.currentPuzzle = pickPuzzleFromBank();
  State.revealedLetters = new Set();
  State.guessedLetters = new Set();
  State.canGuessLetter = false;
  State.currentSpinValue = 0;
  State.hintRevealed = false;

  document.getElementById('puzzleCategory').textContent = State.currentPuzzle.category;
  document.getElementById('puzzleRiddle').textContent = State.currentPuzzle.riddle;
  const hintBox = document.getElementById('extraHintBox');
  hintBox.classList.add('hidden');
  hintBox.textContent = '';

  document.getElementById('btnShowHint').disabled = false;
  document.getElementById('btnSpinWheel').disabled = false;
  document.getElementById('wheelResultBanner').textContent = 'Gire a roleta para valer pontos!';

  renderScoreboards();
  renderPuzzleTiles('tilesWrapper', State.currentPuzzle.word, State.revealedLetters);
  renderKeyboard();
  updateTurnPromptRoleta();
}

function renderPuzzleTiles(containerId, word, revealedSet) {
  const wrapper = document.getElementById(containerId);
  const words = word.toUpperCase().split(' ');
  wrapper.innerHTML = words.map(w => {
    const chars = w.split('').map(ch => {
      const base = stripAccents(ch);
      const isShown = !/[A-Z]/.test(base) || revealedSet.has(base);
      return `<div class="letter-tile ${isShown ? 'revealed' : ''}">${isShown ? ch : ''}</div>`;
    }).join('');
    return `<div class="word-group">${chars}</div>`;
  }).join('');
}

function renderKeyboard() {
  const rows = [
    ['A','B','C','D','E','F','G','H','I'],
    ['J','K','L','M','N','O','P','Q','R'],
    ['S','T','U','V','W','X','Y','Z']
  ];
  const normWord = stripAccents(State.currentPuzzle.word);
  const kb = document.getElementById('keyboardGrid');
  kb.innerHTML = rows.map(row => `
    <div class="kb-row">
      ${row.map(letter => {
        const used = State.guessedLetters.has(letter);
        const inWord = normWord.includes(letter);
        let cls = 'key-btn';
        if (used) cls += inWord ? ' correct' : ' wrong';
        const disabled = used || !State.canGuessLetter || State.isSpinning;
        return `<button type="button" class="${cls}" ${disabled ? 'disabled' : ''} onclick="handleLetterChoice('${letter}')">${letter}</button>`;
      }).join('')}
    </div>
  `).join('');
}

function handleRoletaTurnTimeout() {
  if (State.isSpinning) return;
  Sound.wrong();
  const team = State.teams[State.activeTeamIdx];

  if (State.teamCount === 1) {
    team.score = Math.max(0, team.score - 50);
    renderScoreboards();
    document.getElementById('wheelResultBanner').textContent =
      `⏰ Tempo esgotado (-50 pts)! Gire a roleta novamente.`;
    showToast('⏰ Tempo esgotado (-50 pts)! Tente novamente.');
    State.canGuessLetter = false;
    State.currentSpinValue = 0;
    document.getElementById('btnSpinWheel').disabled = false;
    renderKeyboard();
    updateTurnPromptRoleta();
    return;
  }

  document.getElementById('wheelResultBanner').textContent =
    `⏰ Tempo esgotado para ${team.name}! Passa a vez!`;
  showToast(`⏰ Tempo esgotado para ${team.name}! Passa a vez.`);
  nextTeamTurnRoleta();
}

function updateTurnPromptRoleta() {
  if (State.isSpinning) {
    stopTurnTimer();
    setTurnHighlight(State.activeTeamIdx, 'Girando a roleta...');
  } else if (State.canGuessLetter) {
    setTurnHighlight(State.activeTeamIdx, `15s para escolher uma letra no teclado! (Valendo ${State.currentSpinValue} pontos por letra)`);
    startTurnTimer(15, handleRoletaTurnTimeout);
  } else {
    setTurnHighlight(State.activeTeamIdx, '15s para clicar em "GIRAR ROLETA"!');
    startTurnTimer(15, handleRoletaTurnTimeout);
  }
}

function spinWheel() {
  if (State.isSpinning || State.canGuessLetter) return;
  stopTurnTimer();
  State.isSpinning = true;
  document.getElementById('btnSpinWheel').disabled = true;
  updateTurnPromptRoleta();

  const sliceCount = WHEEL_SLICES.length;
  const arc = (Math.PI * 2) / sliceCount;
  const extraSpins = (5 + Math.floor(Math.random() * 4)) * Math.PI * 2;
  const randomOffset = Math.random() * Math.PI * 2;
  const startAngle = State.wheelAngle;
  const targetAngle = startAngle + extraSpins + randomOffset;
  const duration = 2600;
  const startTime = performance.now();
  let lastSliceIdx = -1;

  function animate(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 4);
    State.wheelAngle = startAngle + (targetAngle - startAngle) * easeOut;
    drawWheel();

    const normAngle = ((State.wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const pointerPos = ((Math.PI * 2) - normAngle) % (Math.PI * 2);
    const currentIdx = Math.floor(pointerPos / arc) % sliceCount;
    if (currentIdx !== lastSliceIdx) {
      Sound.tick();
      lastSliceIdx = currentIdx;
    }

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      State.isSpinning = false;
      resolveSpinOutcome(WHEEL_SLICES[currentIdx]);
    }
  }

  requestAnimationFrame(animate);
}

function resolveSpinOutcome(slice) {
  const team = State.teams[State.activeTeamIdx];
  const banner = document.getElementById('wheelResultBanner');

  if (slice.type === 'points') {
    Sound.correct();
    State.currentSpinValue = slice.value;
    State.canGuessLetter = true;
    banner.textContent = `🎯 Caiu em ${slice.value} PONTOS! Escolha uma letra em 15s.`;
    renderKeyboard();
    updateTurnPromptRoleta();
  } else if (slice.type === 'pass') {
    Sound.wrong();
    if (State.teamCount === 1) {
      team.score = Math.max(0, team.score - 50);
      renderScoreboards();
      banner.textContent = `⏭️ PASSA A VEZ! (-50 pts no modo individual). Gire novamente!`;
      showToast('⏭️ Caiu em PASSA A VEZ (-50 pts)! Gire novamente.');
      setTimeout(() => {
        document.getElementById('btnSpinWheel').disabled = false;
        updateTurnPromptRoleta();
      }, 1000);
    } else {
      banner.textContent = `⏭️ PASSA A VEZ! O turno passou para a próxima equipe.`;
      showToast(`${team.name} caiu em PASSA A VEZ!`);
      setTimeout(() => nextTeamTurnRoleta(), 1100);
    }
  } else if (slice.type === 'bankrupt') {
    Sound.bankrupt();
    team.score = 0;
    renderScoreboards();
    if (State.teamCount === 1) {
      banner.textContent = `💥 PERDE TUDO! Pontos zerados. Gire novamente!`;
      showToast('💥 PERDE TUDO! Seus pontos foram zerados.');
      setTimeout(() => {
        document.getElementById('btnSpinWheel').disabled = false;
        updateTurnPromptRoleta();
      }, 1100);
    } else {
      banner.textContent = `💥 PERDE TUDO! Pontos zerados e passa a vez.`;
      showToast(`${team.name} perdeu os pontos!`);
      setTimeout(() => nextTeamTurnRoleta(), 1300);
    }
  } else if (slice.type === 'quiz') {
    Sound.correct();
    banner.textContent = `⚡ DESAFIO QUIZ RELÂMPAGO! Valendo +400 pontos.`;
    openQuizModal();
  }
}

function nextTeamTurnRoleta() {
  stopTurnTimer();
  State.activeTeamIdx = (State.activeTeamIdx + 1) % State.teams.length;
  State.canGuessLetter = false;
  State.currentSpinValue = 0;
  document.getElementById('btnSpinWheel').disabled = false;
  renderScoreboards();
  renderKeyboard();
  updateTurnPromptRoleta();
}

function handleLetterChoice(letter) {
  if (!State.canGuessLetter || State.isSpinning || State.guessedLetters.has(letter)) return;
  stopTurnTimer();
  State.guessedLetters.add(letter);
  State.canGuessLetter = false;

  const normWord = stripAccents(State.currentPuzzle.word);
  const matches = normWord.split('').filter(c => c === letter).length;
  const team = State.teams[State.activeTeamIdx];

  if (matches > 0) {
    Sound.correct();
    State.revealedLetters.add(letter);
    const earned = matches * State.currentSpinValue;
    team.score += earned;
    renderScoreboards();
    renderPuzzleTiles('tilesWrapper', State.currentPuzzle.word, State.revealedLetters);
    renderKeyboard();

    document.getElementById('wheelResultBanner').textContent =
      `✅ Letra "${letter}" aparece ${matches}x! +${earned} pts para ${team.name}!`;

    if (isPuzzleSolved()) {
      handleRoundCompletedRoleta(team);
    } else {
      document.getElementById('btnSpinWheel').disabled = false;
      updateTurnPromptRoleta();
    }
  } else {
    Sound.wrong();
    renderKeyboard();
    if (State.teamCount === 1) {
      team.score = Math.max(0, team.score - 30);
      renderScoreboards();
      document.getElementById('wheelResultBanner').textContent =
        `❌ Não há letra "${letter}" (-30 pts). Gire novamente!`;
      document.getElementById('btnSpinWheel').disabled = false;
      updateTurnPromptRoleta();
    } else {
      document.getElementById('wheelResultBanner').textContent =
        `❌ Não há letra "${letter}". Passa a vez!`;
      setTimeout(() => nextTeamTurnRoleta(), 950);
    }
  }
}

function isPuzzleSolved() {
  const normWord = stripAccents(State.currentPuzzle.word);
  for (const ch of normWord) {
    if (/[A-Z]/.test(ch) && !State.revealedLetters.has(ch)) return false;
  }
  return true;
}

function revealExtraHint() {
  if (State.hintRevealed) return;
  Sound.click();
  const team = State.teams[State.activeTeamIdx];
  team.score = Math.max(0, team.score - 100);
  renderScoreboards();
  State.hintRevealed = true;
  document.getElementById('btnShowHint').disabled = true;
  const hintBox = document.getElementById('extraHintBox');
  hintBox.textContent = `💡 Pista Bíblica: ${State.currentPuzzle.hint}`;
  hintBox.classList.remove('hidden');
}

function openGuessWordModal() {
  if (State.isSpinning) return;
  Sound.click();
  stopTurnTimer();
  const inp = document.getElementById('wordGuessInput');
  inp.value = '';
  document.getElementById('guessModal').classList.remove('hidden');
  setTimeout(() => inp.focus(), 60);
}

function closeGuessModal() {
  document.getElementById('guessModal').classList.add('hidden');
  if (State.activeRoundMode === 'roleta' && !isPuzzleSolved()) {
    updateTurnPromptRoleta();
  }
}

function submitWordGuess() {
  const raw = document.getElementById('wordGuessInput').value.trim();
  if (!raw) return;
  document.getElementById('guessModal').classList.add('hidden');

  const team = State.teams[State.activeTeamIdx];
  const guessNorm = stripAccents(raw);
  const targetNorm = stripAccents(State.currentPuzzle.word);

  if (guessNorm === targetNorm) {
    targetNorm.split('').forEach(c => {
      if (/[A-Z]/.test(c)) State.revealedLetters.add(c);
    });
    renderPuzzleTiles('tilesWrapper', State.currentPuzzle.word, State.revealedLetters);
    team.score += 500;
    renderScoreboards();
    handleRoundCompletedRoleta(team, true);
  } else {
    Sound.wrong();
    if (State.teamCount === 1) {
      team.score = Math.max(0, team.score - 100);
      renderScoreboards();
      showToast(`❌ Palpite "${raw}" incorreto (-100 pts)! Continue jogando.`);
      updateTurnPromptRoleta();
    } else {
      showToast(`❌ Palpite "${raw}" incorreto! Passa a vez.`);
      nextTeamTurnRoleta();
    }
  }
}

function handleRoundCompletedRoleta(winnerTeam, wasDirectGuess = false) {
  stopTurnTimer();
  Sound.fanfare();
  document.getElementById('btnSpinWheel').disabled = true;
  State.canGuessLetter = false;
  renderKeyboard();

  const msg = wasDirectGuess
    ? `🎉 ${winnerTeam.name} acertou a palavra "${State.currentPuzzle.word}" (+500 pts)!`
    : `🎉 ${winnerTeam.name} completou "${State.currentPuzzle.word}"!`;
  document.getElementById('wheelResultBanner').textContent = msg;
  showToast(msg);

  setTimeout(() => advanceToNextRoundOrFinal(), 2300);
}
