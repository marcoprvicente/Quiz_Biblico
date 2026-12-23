/* =========================================================================
   PERSISTÊNCIA SEGURA DO RANKING INDIVIDUAL (COM FALLBACK EM MEMÓRIA)
   ========================================================================= */
const SOLO_RANKING_KEY = 'gincana_biblica_solo_ranking_v1';
let memorySoloRanking = [];

function getSoloRankingList() {
  try {
    const raw = localStorage.getItem(SOLO_RANKING_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memorySoloRanking = parsed;
        return parsed;
      }
    }
  } catch (e) {
    // Fallback em memória caso localStorage esteja bloqueado
  }
  return [...memorySoloRanking];
}

function persistSoloRankingList(list) {
  memorySoloRanking = list;
  try {
    localStorage.setItem(SOLO_RANKING_KEY, JSON.stringify(list));
  } catch (e) {
    // Ignora erro de quota/iframe e mantém em memória
  }
}

function recordSoloScore() {
  if (State.teamCount !== 1 || State.soloScoreRecorded) return null;
  State.soloScoreRecorded = true;

  const player = State.teams[0];
  const modeMeta = MODE_META[State.selectedGameMode] || MODE_META.roleta;
  const entry = {
    id: 'solo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    name: player.name,
    score: player.score,
    modeLabel: modeMeta.label,
    rounds: State.totalRounds,
    difficulty: State.difficulty,
    date: new Date().toLocaleDateString('pt-BR')
  };

  const list = getSoloRankingList();
  list.push(entry);
  list.sort((a, b) => b.score - a.score);
  const trimmed = list.slice(0, 30);
  persistSoloRankingList(trimmed);

  const rankPosition = trimmed.findIndex(item => item.id === entry.id) + 1;
  return { entry, rankPosition, totalRecords: trimmed.length };
}

function openRankingModal() {
  Sound.click();
  const list = getSoloRankingList();
  const tbody = document.getElementById('rankingTableBody');

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:20px; color:#93c5fd;">
          Nenhum recorde individual registrado ainda. Selecione <strong>👤 Individual</strong> na tela inicial e jogue para entrar no ranking!
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = list.map((r, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`;
      return `
        <tr class="${idx < 3 ? 'top-record' : ''}">
          <td style="font-weight:900; color:#fef08a;">${medal}</td>
          <td style="font-weight:800; color:#ffffff;">${r.name}</td>
          <td>${r.modeLabel}</td>
          <td>${r.rounds} rod. • ${r.difficulty}</td>
          <td style="font-weight:900; color:#fde047;">${Number(r.score).toLocaleString('pt-BR')} pts</td>
          <td style="font-size:0.76rem; color:#cbd5e1;">${r.date}</td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('rankingModal').classList.remove('hidden');
}

function closeRankingModal() {
  Sound.click();
  document.getElementById('rankingModal').classList.add('hidden');
}

function clearSoloRanking() {
  Sound.click();
  persistSoloRankingList([]);
  openRankingModal();
  showToast('🗑️ Recordes individuais limpos.');
}

/* =========================================================================
   ESTADO GLOBAL DA GINCANA
   ========================================================================= */
const State = {
  teamCount: 2,
  totalRounds: 3,
  difficulty: 'Progressiva',
  theme: 'Todos',
  selectedGameMode: 'roleta',
  activeRoundMode: 'roleta',
  teams: [
    { name: 'Equipe Azul', colorClass: 'blue', score: 0 },
    { name: 'Equipe Vermelha', colorClass: 'red', score: 0 },
    { name: 'Equipe Amarela', colorClass: 'yellow', score: 0 },
    { name: 'Equipe Verde', colorClass: 'green', score: 0 }
  ],
  soloPlayerName: 'Jogador 1',
  soloScoreRecorded: false,
  currentRound: 1,
  activeTeamIdx: 0,
  currentPuzzle: null,
  currentQuizObj: null,
  revealedLetters: new Set(),
  guessedLetters: new Set(),
  usedPuzzleWords: new Set(),
  usedQuizIndexes: new Set(),
  wheelAngle: 0,
  isSpinning: false,
  canGuessLetter: false,
  currentSpinValue: 0,
  hintRevealed: false,
  // Cronômetros
  turnTimerId: null,
  turnSecondsLeft: 0,
  modalQuizTimerId: null,
  modalQuizSecondsLeft: 0,
  quizPassedByTimeout: false,
  prState: {
    stage: 'initial',
    originalTeamIdx: 0,
    pointValue: 300
  },
  wsState: {
    size: 10,
    grid: [],
    targetWordClean: '',
    targetCells: [],
    selectedCells: [],
    found: false,
    hintUsed: false
  },
  finalTimerId: null,
  finalSecondsLeft: 30,
  finalPuzzle: null,
  finalistIdx: 0,
  finalistQueue: [],
  finalistQueuePos: 0,
  sdState: {
    active: false,
    contenders: [],
    pos: 0,
    results: {},
    currentQuestion: null
  }
};

const WHEEL_SLICES = [
  { label: '100', type: 'points', value: 100, color: '#1d4ed8', textColor: '#ffffff' },
  { label: 'PASSA\nA VEZ', type: 'pass', value: 0, color: '#ef4444', textColor: '#ffffff' },
  { label: '500', type: 'points', value: 500, color: '#16a34a', textColor: '#ffffff' },
  { label: '200', type: 'points', value: 200, color: '#ea580c', textColor: '#ffffff' },
  { label: 'QUIZ\n+400', type: 'quiz', value: 400, color: '#9333ea', textColor: '#fef08a' },
  { label: '600', type: 'points', value: 600, color: '#2563eb', textColor: '#ffffff' },
  { label: 'PERDE\nTUDO', type: 'bankrupt', value: 0, color: '#991b1b', textColor: '#fef08a' },
  { label: '150', type: 'points', value: 150, color: '#f97316', textColor: '#ffffff' },
  { label: '400', type: 'points', value: 400, color: '#dc2626', textColor: '#ffffff' },
  { label: 'PASSA\nA VEZ', type: 'pass', value: 0, color: '#0284c7', textColor: '#ffffff' },
  { label: '250', type: 'points', value: 250, color: '#15803d', textColor: '#ffffff' },
  { label: '300', type: 'points', value: 300, color: '#6d28d9', textColor: '#ffffff' }
];

/* =========================================================================
   CRONÔMETRO DE TURNO
   ========================================================================= */
function startTurnTimer(seconds, onTimeout) {
  stopTurnTimer();
  State.turnSecondsLeft = seconds;

  const pill = document.getElementById('turnTimerPill');
  const valEl = document.getElementById('turnTimerValue');
  if (!pill || !valEl) return;

  pill.classList.remove('hidden', 'urgent');
  valEl.textContent = String(seconds).padStart(2, '0');

  State.turnTimerId = setInterval(() => {
    State.turnSecondsLeft -= 1;
    const left = Math.max(0, State.turnSecondsLeft);
    valEl.textContent = String(left).padStart(2, '0');

    if (left <= 5 && left > 0) {
      pill.classList.add('urgent');
      Sound.tick();
    }

    if (left <= 0) {
      stopTurnTimer();
      if (typeof onTimeout === 'function') {
        onTimeout();
      }
    }
  }, 1000);
}

function stopTurnTimer() {
  if (State.turnTimerId) {
    clearInterval(State.turnTimerId);
    State.turnTimerId = null;
  }
  const pill = document.getElementById('turnTimerPill');
  if (pill) {
    pill.classList.add('hidden');
    pill.classList.remove('urgent');
  }
}

function startModalQuizTimer(seconds, onTimeout) {
  stopModalQuizTimer();
  State.modalQuizSecondsLeft = seconds;

  const pill = document.getElementById('modalQuizTimerPill');
  const valEl = document.getElementById('modalQuizTimerValue');
  if (!pill || !valEl) return;

  pill.classList.remove('hidden', 'urgent');
  valEl.textContent = String(seconds).padStart(2, '0');

  State.modalQuizTimerId = setInterval(() => {
    State.modalQuizSecondsLeft -= 1;
    const left = Math.max(0, State.modalQuizSecondsLeft);
    valEl.textContent = String(left).padStart(2, '0');

    if (left <= 5 && left > 0) {
      pill.classList.add('urgent');
      Sound.tick();
    }

    if (left <= 0) {
      stopModalQuizTimer();
      if (typeof onTimeout === 'function') {
        onTimeout();
      }
    }
  }, 1000);
}

function stopModalQuizTimer() {
  if (State.modalQuizTimerId) {
    clearInterval(State.modalQuizTimerId);
    State.modalQuizTimerId = null;
  }
  const pill = document.getElementById('modalQuizTimerPill');
  if (pill) {
    pill.classList.add('hidden');
    pill.classList.remove('urgent');
  }
}

/* =========================================================================
   UTILITÁRIOS DE TEXTO E TOAST
   ========================================================================= */
function stripAccents(str) {
  return String(str || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

let toastTimeout = null;
function showToast(msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => box.classList.add('hidden'), 3200);
}

function showScreen(screenId) {
  ['screenSetup', 'screenGame', 'screenFinal', 'screenWinner'].forEach(id => {
    const el = document.getElementById(id);
    if (id === screenId) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });

  const isSetup = screenId === 'screenSetup';
  document.getElementById('headerMiniLogo').classList.toggle('hidden', isSetup);
  document.getElementById('btnExitToMenu').classList.toggle('hidden', isSetup);
}

/* =========================================================================
   TELA 1: CONFIGURAÇÃO DE MODO INDIVIDUAL OU EQUIPES (ATÉ 4)
   ========================================================================= */
function renderTeamSetupCards() {
  const grid = document.getElementById('teamsSetupGrid');
  const heading = document.getElementById('setupParticipantsHeading');

  if (State.teamCount === 1) {
    grid.classList.add('solo-mode');
    if (heading) heading.textContent = 'Modo Individual — Seus recordes serão salvos no Ranking!';
    grid.innerHTML = `
      <div class="team-setup-card yellow">
        <div class="team-icon-badge">👤</div>
        <div class="team-input-group">
          <label for="teamInput_0">Nome do Jogador (Modo Individual)</label>
          <input id="teamInput_0" class="team-name-input" type="text" maxlength="22" value="${State.soloPlayerName}" />
        </div>
      </div>
    `;
    return;
  }

  grid.classList.remove('solo-mode');
  if (heading) heading.textContent = 'Monte suas equipes (ou jogue individual)';

  const defaults = [
    { label: 'Equipe Azul', color: 'blue', icon: '🔵' },
    { label: 'Equipe Vermelha', color: 'red', icon: '🔴' },
    { label: 'Equipe Amarela', color: 'yellow', icon: '🟡' },
    { label: 'Equipe Verde', color: 'green', icon: '🟢' }
  ];
  grid.innerHTML = '';
  for (let i = 0; i < State.teamCount; i++) {
    const d = defaults[i];
    const currentVal = (State.teams[i]?.name && State.teams[i].name !== State.soloPlayerName)
      ? State.teams[i].name
      : d.label;
    grid.innerHTML += `
      <div class="team-setup-card ${d.color}">
        <div class="team-icon-badge">${d.icon}</div>
        <div class="team-input-group">
          <label for="teamInput_${i}">${d.label}</label>
          <input id="teamInput_${i}" class="team-name-input" type="text" maxlength="22" value="${currentVal}" />
        </div>
      </div>
    `;
  }
}

function setGameMode(mode) {
  Sound.click();
  State.selectedGameMode = mode;
  document.querySelectorAll('#gameModesGrid .mode-card-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function updateSegActive(groupId, activeText) {
  document.querySelectorAll(`#${groupId} .seg-btn`).forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim() === String(activeText));
  });
}

function setTeamCount(n) {
  Sound.click();
  if (State.teamCount === 1) {
    const inp0 = document.getElementById('teamInput_0');
    if (inp0 && inp0.value.trim()) State.soloPlayerName = inp0.value.trim();
  } else {
    for (let i = 0; i < State.teamCount; i++) {
      const inp = document.getElementById(`teamInput_${i}`);
      if (inp && inp.value.trim() && State.teams[i]) State.teams[i].name = inp.value.trim();
    }
  }

  State.teamCount = n;
  document.querySelectorAll('#teamCountGroup .seg-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.val) === n);
  });
  renderTeamSetupCards();
}

function setRoundsCount(r) {
  Sound.click();
  State.totalRounds = r;
  updateSegActive('roundsGroup', r);
}

function setDifficulty(diff) {
  Sound.click();
  State.difficulty = diff;
  updateSegActive('difficultyGroup', diff);
}

function startGame() {
  Sound.click();
  const defaultNames = ['Equipe Azul', 'Equipe Vermelha', 'Equipe Amarela', 'Equipe Verde'];
  const colors = ['blue', 'red', 'yellow', 'green'];
  const activeTeams = [];

  if (State.teamCount === 1) {
    const inp0 = document.getElementById('teamInput_0');
    const pName = (inp0 && inp0.value.trim()) ? inp0.value.trim() : 'Jogador 1';
    State.soloPlayerName = pName;
    activeTeams.push({ name: pName, colorClass: 'blue', score: 0 });
  } else {
    for (let i = 0; i < State.teamCount; i++) {
      const inp = document.getElementById(`teamInput_${i}`);
      const name = (inp && inp.value.trim()) ? inp.value.trim() : defaultNames[i];
      activeTeams.push({ name, colorClass: colors[i], score: 0 });
    }
  }

  State.teams = activeTeams;
  State.soloScoreRecorded = false;
  State.theme = document.getElementById('themeSelect').value;
  State.currentRound = 1;
  State.activeTeamIdx = 0;

  stopTurnTimer();
  stopModalQuizTimer();
  clearInterval(State.finalTimerId);
  stopConfetti();
  showScreen('screenGame');
  startCurrentRound();
}

function confirmBackToMenu() {
  Sound.click();
  stopTurnTimer();
  stopModalQuizTimer();
  clearInterval(State.finalTimerId);
  stopConfetti();
  renderTeamSetupCards();
  showScreen('screenSetup');
}

/* =========================================================================
   AUMENTO GRADATIVO DE DIFICULDADE POR RODADA
   ========================================================================= */
function getEffectiveDifficultyForStage(isFinalStage = false) {
  if (State.difficulty !== 'Progressiva') {
    return State.difficulty;
  }
  if (isFinalStage) return 'Difícil';

  const ratio = State.currentRound / Math.max(1, State.totalRounds);
  if (ratio <= 0.34) return 'Fácil';
  if (ratio <= 0.68) return 'Intermediário';
  return 'Difícil';
}

function getExpectedSubTierForStage(isFinalStage = false) {
  if (isFinalStage) return 3;
  const ratio = State.currentRound / Math.max(1, State.totalRounds);
  if (ratio <= 0.34) return 1;
  if (ratio <= 0.68) return 2;
  return 3;
}

function updateRoundDifficultyBadge() {
  const badge = document.getElementById('roundDifficultyBadge');
  if (!badge) return;
  const eff = getEffectiveDifficultyForStage(false);
  badge.classList.remove('easy', 'medium', 'hard');

  if (eff === 'Fácil') {
    badge.classList.add('easy');
    badge.textContent = '🟢 NÍVEL: FÁCIL';
  } else if (eff === 'Intermediário') {
    badge.classList.add('medium');
    badge.textContent = '🟡 NÍVEL: INTERMEDIÁRIO';
  } else {
    badge.classList.add('hard');
    badge.textContent = '🔴 NÍVEL: DIFÍCIL';
  }
}

/* =========================================================================
   CONTROLE DE RODADAS & SELEÇÃO DE MODALIDADE ATIVA
   ========================================================================= */
function resolveRoundMode() {
  if (State.selectedGameMode !== 'misto') {
    return State.selectedGameMode;
  }
  return MISTO_SEQUENCE[(State.currentRound - 1) % MISTO_SEQUENCE.length];
}

function startCurrentRound() {
  stopTurnTimer();
  stopModalQuizTimer();

  State.activeRoundMode = resolveRoundMode();
  const meta = MODE_META[State.activeRoundMode] || MODE_META.roleta;

  document.getElementById('roundIndicator').textContent = `RODADA ${State.currentRound} DE ${State.totalRounds}`;
  document.getElementById('activeModeBadge').textContent = `${meta.icon} Modalidade: ${meta.label}`;
  updateRoundDifficultyBadge();

  document.getElementById('areaModeRoleta').classList.add('hidden');
  document.getElementById('areaModeQuizPassa').classList.add('hidden');
  document.getElementById('areaModeWordSearch').classList.add('hidden');

  renderScoreboards();

  if (State.activeRoundMode === 'roleta') {
    document.getElementById('areaModeRoleta').classList.remove('hidden');
    drawWheel();
    loadRoundPuzzle();
  } else if (State.activeRoundMode === 'quiz') {
    document.getElementById('areaModeQuizPassa').classList.remove('hidden');
    loadQuizRound(false);
  } else if (State.activeRoundMode === 'passa_repassa') {
    document.getElementById('areaModeQuizPassa').classList.remove('hidden');
    loadQuizRound(true);
  } else if (State.activeRoundMode === 'caca_palavras') {
    document.getElementById('areaModeWordSearch').classList.remove('hidden');
    loadWordSearchRound();
  }
}

function advanceToNextRoundOrFinal() {
  stopTurnTimer();
  stopModalQuizTimer();
  if (State.currentRound < State.totalRounds) {
    State.currentRound += 1;
    State.activeTeamIdx = (State.currentRound - 1) % State.teams.length;
    startCurrentRound();
  } else {
    startFinalChallenge();
  }
}

function renderScoreboards() {
  const strip = document.getElementById('scoreboardStrip');
  strip.innerHTML = State.teams.map((t, idx) => `
    <div class="score-badge ${t.colorClass} ${idx === State.activeTeamIdx ? 'active-turn' : ''}">
      <div class="score-badge-name">${t.name}</div>
      <div class="score-badge-pts">${t.score.toLocaleString('pt-BR')}</div>
    </div>
  `).join('');
}

function setTurnHighlight(teamIdx, actionSubtitle) {
  const team = State.teams[teamIdx];
  const banner = document.getElementById('turnInstruction');
  const teamEl = document.getElementById('turnBannerTeam');
  const actionEl = document.getElementById('turnBannerAction');

  banner.className = `turn-banner-highlight ${team.colorClass}`;
  teamEl.textContent = State.teamCount === 1
    ? `👤 JOGADOR: ${team.name.toUpperCase()}`
    : `🎯 VEZ DE JOGAR: ${team.name.toUpperCase()}`;
  actionEl.textContent = actionSubtitle;
}

/* =========================================================================
   SELEÇÃO ANTI-REPETIÇÃO COM DIFICULDADE GRADATIVA
   ========================================================================= */
function pickPuzzleFromBank(maxLen = 99, isFinalStage = false) {
  const targetDiff = getEffectiveDifficultyForStage(isFinalStage);
  const targetTier = getExpectedSubTierForStage(isFinalStage);

  let basePool = PUZZLE_BANK.filter(p =>
    !State.usedPuzzleWords.has(p.word) &&
    stripAccents(p.word).replace(/[^A-Z]/g, '').length <= maxLen
  );

  if (basePool.length === 0) {
    State.usedPuzzleWords.clear();
    basePool = PUZZLE_BANK.filter(p => stripAccents(p.word).replace(/[^A-Z]/g, '').length <= maxLen);
  }

  let pool = basePool;
  if (State.theme !== 'Todos') {
    const byTheme = pool.filter(p => p.theme === State.theme);
    if (byTheme.length > 0) pool = byTheme;
  }

  const byDiff = pool.filter(p => p.difficulty === targetDiff);
  if (byDiff.length > 0) {
    pool = byDiff;
  } else if (State.difficulty === 'Progressiva') {
    // Fallback escalonado se algum tema específico tiver poucos itens naquela faixa
    const fallbackOrder = targetDiff === 'Difícil'
      ? ['Intermediário', 'Fácil']
      : targetDiff === 'Intermediário'
        ? ['Fácil', 'Difícil']
        : ['Intermediário', 'Difícil'];
    for (const fb of fallbackOrder) {
      const alt = pool.filter(p => p.difficulty === fb);
      if (alt.length > 0) {
        pool = alt;
        break;
      }
    }
  }

  // Ordena pelo sub-nível (tier) mais próximo da rodada atual para progressão suave
  const byTier = pool.filter(p => (p.tier || 1) === targetTier);
  if (byTier.length > 0) pool = byTier;

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  State.usedPuzzleWords.add(chosen.word);
  return chosen;
}

function pickQuizQuestionFromBank(isFinalStage = false) {
  const targetDiff = getEffectiveDifficultyForStage(isFinalStage);
  const targetTier = getExpectedSubTierForStage(isFinalStage);

  let basePool = QUIZ_QUESTIONS.map((item, idx) => ({ item, idx }))
    .filter(x => !State.usedQuizIndexes.has(x.idx));

  if (basePool.length === 0) {
    State.usedQuizIndexes.clear();
    basePool = QUIZ_QUESTIONS.map((item, idx) => ({ item, idx }));
  }

  let pool = basePool;
  if (State.theme !== 'Todos') {
    const byTheme = pool.filter(x => x.item.theme === State.theme);
    if (byTheme.length > 0) pool = byTheme;
  }

  const byDiff = pool.filter(x => x.item.difficulty === targetDiff);
  if (byDiff.length > 0) {
    pool = byDiff;
  } else if (State.difficulty === 'Progressiva') {
    const fallbackOrder = targetDiff === 'Difícil'
      ? ['Intermediário', 'Fácil']
      : targetDiff === 'Intermediário'
        ? ['Fácil', 'Difícil']
        : ['Intermediário', 'Difícil'];
    for (const fb of fallbackOrder) {
      const alt = pool.filter(x => x.item.difficulty === fb);
      if (alt.length > 0) {
        pool = alt;
        break;
      }
    }
  }

  const byTier = pool.filter(x => (x.item.tier || 1) === targetTier);
  if (byTier.length > 0) pool = byTier;

  const picked = pool[Math.floor(Math.random() * pool.length)];
  State.usedQuizIndexes.add(picked.idx);
  return picked.item;
}

/* =========================================================================
   TELA 3: GRANDE DESAFIO FINAL (INDIVIDUAL, EMPATE NO TOPO + MORTE SÚBITA)
   ========================================================================= */
function getTopScoringTeamIndices() {
  const maxScore = Math.max(...State.teams.map(t => t.score));
  const indices = [];
  State.teams.forEach((t, idx) => {
    if (t.score === maxScore) indices.push(idx);
  });
  return indices;
}

function startFinalChallenge() {
  stopTurnTimer();
  stopModalQuizTimer();
  clearInterval(State.finalTimerId);

  State.sdState.active = false;
  State.finalistQueue = getTopScoringTeamIndices();
  State.finalistQueuePos = 0;

  showScreen('screenFinal');
  launchNextFinalistWordChallenge();
}

function launchNextFinalistWordChallenge() {
  clearInterval(State.finalTimerId);

  const teamIdx = State.finalistQueue[State.finalistQueuePos];
  State.finalistIdx = teamIdx;
  const finalist = State.teams[teamIdx];
  const isTied = State.finalistQueue.length > 1;

  document.getElementById('finalMainBanner').textContent = State.teamCount === 1
    ? 'GRANDE DESAFIO FINAL INDIVIDUAL'
    : isTied
      ? 'GRANDE DESAFIO FINAL • DISPUTA DE EMPATE'
      : 'GRANDE DESAFIO FINAL';

  const tieBadge = document.getElementById('finalTieBadge');
  if (isTied) {
    tieBadge.classList.remove('hidden');
    tieBadge.textContent = `⚖️ EMPATE NO TOPO! Finalista ${State.finalistQueuePos + 1} de ${State.finalistQueue.length}: ${finalist.name.toUpperCase()}`;
  } else {
    tieBadge.classList.add('hidden');
  }

  document.getElementById('finalWordChallengeArea').classList.remove('hidden');
  document.getElementById('finalSuddenDeathArea').classList.add('hidden');

  State.finalPuzzle = pickPuzzleFromBank(99, true);
  const targetWord = State.finalPuzzle.word.toUpperCase();
  const normLetters = [...new Set(stripAccents(targetWord).split('').filter(c => /[A-Z]/.test(c)))];

  const revealCount = Math.max(1, Math.floor(normLetters.length * 0.55));
  const shuffledLetters = [...normLetters].sort(() => Math.random() - 0.5);
  const initialRevealed = new Set(shuffledLetters.slice(0, revealCount));

  const card = document.getElementById('finalistCard');
  card.className = `finalist-card ${finalist.colorClass}`;
  document.getElementById('finalistName').textContent = finalist.name.toUpperCase();
  document.getElementById('finalistScore').textContent = `${finalist.score.toLocaleString('pt-BR')} PONTOS`;

  document.getElementById('finalCategory').textContent = State.finalPuzzle.category;
  document.getElementById('finalRiddle').textContent = State.finalPuzzle.riddle;
  renderPuzzleTiles('finalTilesWrapper', targetWord, initialRevealed);

  const inp = document.getElementById('finalGuessInput');
  inp.value = '';
  inp.disabled = false;
  setTimeout(() => inp.focus(), 80);

  State.finalSecondsLeft = 30;
  const timerCircle = document.getElementById('finalTimerCircle');
  timerCircle.classList.remove('urgent');
  timerCircle.textContent = '00:30';

  State.finalTimerId = setInterval(() => {
    State.finalSecondsLeft -= 1;
    const secStr = String(Math.max(0, State.finalSecondsLeft)).padStart(2, '0');
    timerCircle.textContent = `00:${secStr}`;
    if (State.finalSecondsLeft <= 10) {
      timerCircle.classList.add('urgent');
      Sound.tick();
    }
    if (State.finalSecondsLeft <= 0) {
      clearInterval(State.finalTimerId);
      finishFinalChallenge(false);
    }
  }, 1000);
}

function submitFinalChallenge() {
  const inp = document.getElementById('finalGuessInput');
  if (inp.disabled) return;
  const val = inp.value.trim();
  if (!val) return;
  const isRight = stripAccents(val) === stripAccents(State.finalPuzzle.word);
  if (isRight) {
    clearInterval(State.finalTimerId);
    finishFinalChallenge(true);
  } else {
    Sound.wrong();
    showToast('❌ Ainda não é essa palavra! Tente novamente antes do tempo acabar!');
    inp.select();
  }
}

function finishFinalChallenge(won) {
  const inp = document.getElementById('finalGuessInput');
  if (inp) inp.disabled = true;

  const finalist = State.teams[State.finalistIdx];
  const allLetters = new Set(stripAccents(State.finalPuzzle.word).split('').filter(c => /[A-Z]/.test(c)));
  renderPuzzleTiles('finalTilesWrapper', State.finalPuzzle.word, allLetters);

  if (won) {
    Sound.fanfare();
    finalist.score += 1000;
    document.getElementById('finalistScore').textContent = `${finalist.score.toLocaleString('pt-BR')} PONTOS`;
    showToast(`🏆 INCRÍVEL! ${finalist.name} acertou "${State.finalPuzzle.word}" e ganhou +1.000 PONTOS!`);
  } else {
    Sound.wrong();
    showToast(`⏰ Tempo esgotado para ${finalist.name}! A palavra era "${State.finalPuzzle.word}".`);
  }

  setTimeout(() => {
    if (State.finalistQueuePos + 1 < State.finalistQueue.length) {
      State.finalistQueuePos += 1;
      launchNextFinalistWordChallenge();
      return;
    }

    const stillTied = getTopScoringTeamIndices();
    if (stillTied.length > 1) {
      startSuddenDeathTieBreaker(stillTied);
    } else {
      showWinnerScreen();
    }
  }, 2300);
}

/* =========================================================================
   DESEMPATE MORTE SÚBITA
   ========================================================================= */
function startSuddenDeathTieBreaker(contenderIndices) {
  clearInterval(State.finalTimerId);
  State.sdState = {
    active: true,
    contenders: [...contenderIndices],
    pos: 0,
    results: {},
    currentQuestion: null
  };

  document.getElementById('finalMainBanner').textContent = '⚡ MORTE SÚBITA • DESEMPATE FINAL';
  const tieBadge = document.getElementById('finalTieBadge');
  tieBadge.classList.remove('hidden');
  tieBadge.textContent = '⚖️ O empate persistiu! Cada equipe responde 1 pergunta rápida (15s) até desempatar!';

  document.getElementById('finalWordChallengeArea').classList.add('hidden');
  document.getElementById('finalSuddenDeathArea').classList.remove('hidden');

  loadNextSuddenDeathTurn();
}

function loadNextSuddenDeathTurn() {
  clearInterval(State.finalTimerId);
  const teamIdx = State.sdState.contenders[State.sdState.pos];
  const team = State.teams[teamIdx];

  const card = document.getElementById('finalistCard');
  card.className = `finalist-card ${team.colorClass}`;
  document.getElementById('finalistName').textContent = team.name.toUpperCase();
  document.getElementById('finalistScore').textContent = `${team.score.toLocaleString('pt-BR')} PONTOS`;

  const qObj = pickQuizQuestionFromBank(true);
  State.sdState.currentQuestion = qObj;

  document.getElementById('sdCategory').textContent = `⚡ MORTE SÚBITA • VEZ DE ${team.name.toUpperCase()}`;
  document.getElementById('sdQuestionText').textContent = qObj.q;

  const fb = document.getElementById('sdFeedbackText');
  fb.classList.add('hidden');

  const letters = ['A', 'B', 'C', 'D'];
  const shuffled = [...qObj.options].sort(() => Math.random() - 0.5);
  const grid = document.getElementById('sdOptionsGrid');
  grid.innerHTML = shuffled.map((opt, idx) => `
    <button type="button" class="stage-opt-btn"
      onclick="submitSuddenDeathAnswer(this, '${opt.replace(/'/g, "\\'")}', '${qObj.answer.replace(/'/g, "\\'")}')">
      <span class="stage-opt-letter">${letters[idx]}</span>
      <span>${opt}</span>
    </button>
  `).join('');

  State.finalSecondsLeft = 15;
  const timerCircle = document.getElementById('finalTimerCircle');
  timerCircle.classList.remove('urgent');
  timerCircle.textContent = '00:15';

  State.finalTimerId = setInterval(() => {
    State.finalSecondsLeft -= 1;
    const secStr = String(Math.max(0, State.finalSecondsLeft)).padStart(2, '0');
    timerCircle.textContent = `00:${secStr}`;
    if (State.finalSecondsLeft <= 5) {
      timerCircle.classList.add('urgent');
      Sound.tick();
    }
    if (State.finalSecondsLeft <= 0) {
      clearInterval(State.finalTimerId);
      handleSuddenDeathTimeout();
    }
  }, 1000);
}

function handleSuddenDeathTimeout() {
  Sound.wrong();
  const qObj = State.sdState.currentQuestion;
  const teamIdx = State.sdState.contenders[State.sdState.pos];
  const team = State.teams[teamIdx];

  document.querySelectorAll('#sdOptionsGrid .stage-opt-btn').forEach(b => {
    b.disabled = true;
    if (b.textContent.includes(qObj.answer)) b.classList.add('correct-opt');
  });

  State.sdState.results[teamIdx] = false;
  const fb = document.getElementById('sdFeedbackText');
  fb.style.color = '#fca5a5';
  fb.textContent = `⏰ Tempo esgotado para ${team.name}! Resposta certa: ${qObj.answer}.`;
  fb.classList.remove('hidden');

  setTimeout(() => advanceSuddenDeathStep(), 1900);
}

function submitSuddenDeathAnswer(btn, selected, correct) {
  clearInterval(State.finalTimerId);
  document.querySelectorAll('#sdOptionsGrid .stage-opt-btn').forEach(b => b.disabled = true);

  const teamIdx = State.sdState.contenders[State.sdState.pos];
  const team = State.teams[teamIdx];
  const fb = document.getElementById('sdFeedbackText');

  if (selected === correct) {
    Sound.correct();
    btn.classList.add('correct-opt');
    State.sdState.results[teamIdx] = true;
    fb.style.color = '#86efac';
    fb.textContent = `✅ ${team.name} acertou!`;
  } else {
    Sound.wrong();
    btn.classList.add('wrong-opt');
    document.querySelectorAll('#sdOptionsGrid .stage-opt-btn').forEach(b => {
      if (b.textContent.includes(correct)) b.classList.add('correct-opt');
    });
    State.sdState.results[teamIdx] = false;
    fb.style.color = '#fca5a5';
    fb.textContent = `❌ ${team.name} errou! Resposta certa: ${correct}.`;
  }

  fb.classList.remove('hidden');
  setTimeout(() => advanceSuddenDeathStep(), 1800);
}

function advanceSuddenDeathStep() {
  if (State.sdState.pos + 1 < State.sdState.contenders.length) {
    State.sdState.pos += 1;
    loadNextSuddenDeathTurn();
    return;
  }

  const winners = State.sdState.contenders.filter(idx => State.sdState.results[idx] === true);

  if (winners.length === 1) {
    const champIdx = winners[0];
    State.teams[champIdx].score += 500;
    showToast(`🏆 ${State.teams[champIdx].name} venceu a Morte Súbita (+500 pts)!`);
    showWinnerScreen();
  } else if (winners.length > 1) {
    State.sdState.contenders = winners;
    State.sdState.pos = 0;
    State.sdState.results = {};
    showToast('🔥 Ambas acertaram! Nova rodada de Morte Súbita!');
    loadNextSuddenDeathTurn();
  } else {
    State.sdState.pos = 0;
    State.sdState.results = {};
    showToast('⚖️ Ninguém acertou! Nova pergunta de Morte Súbita!');
    loadNextSuddenDeathTurn();
  }
}

/* =========================================================================
   TELA 4: TELA DE VENCEDOR / RESULTADO INDIVIDUAL + CONFETES
   ========================================================================= */
function showWinnerScreen() {
  stopTurnTimer();
  stopModalQuizTimer();
  clearInterval(State.finalTimerId);
  Sound.fanfare();
  showScreen('screenWinner');

  const headline = document.getElementById('winnerHeadline');
  const soloRankBox = document.getElementById('soloWinnerRankBox');
  const btnWinnerOpenRanking = document.getElementById('btnWinnerOpenRanking');

  if (State.teamCount === 1) {
    headline.textContent = 'DESAFIO CONCLUÍDO!';
    const recordInfo = recordSoloScore();
    const topList = getSoloRankingList().slice(0, 5);

    soloRankBox.classList.remove('hidden');
    btnWinnerOpenRanking.classList.remove('hidden');

    const posText = recordInfo
      ? `🏅 Sua posição no Ranking Individual: <strong>${recordInfo.rankPosition}º lugar</strong> de ${recordInfo.totalRecords} partida(s)!`
      : '';

    soloRankBox.innerHTML = `
      <div style="font-size:0.95rem; color:#fef08a; margin-bottom:10px;">${posText}</div>
      <div style="font-size:0.8rem; font-weight:800; color:#93c5fd; text-transform:uppercase; margin-bottom:6px;">
        Top 5 Recordes Individuais
      </div>
      ${topList.map((r, i) => `
        <div style="display:flex; justify-content:space-between; padding:4px 8px; border-bottom:1px solid rgba(255,255,255,0.12); font-size:0.84rem;">
          <span>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}º`} <strong>${r.name}</strong> (${r.modeLabel})</span>
          <span style="color:#fde047; font-weight:800;">${Number(r.score).toLocaleString('pt-BR')} pts</span>
        </div>
      `).join('')}
    `;
  } else {
    headline.textContent = 'PARABÉNS, CAMPEÕES!';
    soloRankBox.classList.add('hidden');
    btnWinnerOpenRanking.classList.add('hidden');
  }

  const sorted = [...State.teams].sort((a, b) => b.score - a.score);
  const champ = sorted[0];
  const others = sorted.slice(1);

  const podium = document.getElementById('podiumCards');
  podium.innerHTML = `
    <div class="champion-banner ${champ.colorClass}">
      <h3>${State.teamCount === 1 ? '👤' : '🥇'} ${champ.name.toUpperCase()}</h3>
      <div class="pts">${champ.score.toLocaleString('pt-BR')} PONTOS</div>
    </div>
    ${others.map((t, i) => `
      <div class="runnerup-banner">
        <div style="font-size:0.85rem; opacity:0.9;">${i + 2}º LUGAR — ${t.name.toUpperCase()}</div>
        <div style="font-size:1.1rem; color:#fde047;">${t.score.toLocaleString('pt-BR')} PONTOS</div>
      </div>
    `).join('')}
  `;

  startConfetti();
}

function playAgainSameTeams() {
  Sound.click();
  stopConfetti();
  State.teams.forEach(t => t.score = 0);
  State.soloScoreRecorded = false;
  State.currentRound = 1;
  State.activeTeamIdx = 0;
  showScreen('screenGame');
  startCurrentRound();
}

function backToStartScreen() {
  Sound.click();
  stopTurnTimer();
  stopModalQuizTimer();
  clearInterval(State.finalTimerId);
  stopConfetti();
  renderTeamSetupCards();
  showScreen('screenSetup');
}

/* =========================================================================
   ANIMAÇÃO DE CONFETES
   ========================================================================= */
let confettiAnimId = null;
function startConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  canvas.classList.remove('hidden');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#facc15', '#3b82f6', '#ef4444', '#22c55e', '#f97316', '#ffffff'];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: 8 + Math.random() * 8,
    h: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    vy: 2 + Math.random() * 3.5,
    vx: -1.5 + Math.random() * 3,
    rot: Math.random() * Math.PI * 2,
    vrot: -0.08 + Math.random() * 0.16
  }));

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y > canvas.height + 20) {
        p.y = -15;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    confettiAnimId = requestAnimationFrame(loop);
  }
  loop();
}

function stopConfetti() {
  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
  const canvas = document.getElementById('confettiCanvas');
  if (canvas) canvas.classList.add('hidden');
}

/* =========================================================================
   ATALHOS DE TECLADO FÍSICO NA ROLETA DAS LETRAS
   ========================================================================= */
window.addEventListener('keydown', (e) => {
  if (document.getElementById('screenGame').classList.contains('hidden')) return;
  if (State.activeRoundMode !== 'roleta') return;
  if (!document.getElementById('quizModal').classList.contains('hidden')) return;
  if (!document.getElementById('guessModal').classList.contains('hidden')) return;

  const key = e.key.toUpperCase();
  if (/^[A-Z]$/.test(key) && State.canGuessLetter && !State.isSpinning) {
    handleLetterChoice(key);
  } else if (e.code === 'Space' && !State.canGuessLetter && !State.isSpinning) {
    e.preventDefault();
    spinWheel();
  }
});

// Inicialização
renderTeamSetupCards();
