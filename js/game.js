/* =========================================================================
       ESTADO DA GINCANA
       ========================================================================= */
    const State = {
      teamCount: 2,
      totalRounds: 3,
      difficulty: 'Fácil',
      theme: 'Todos',
      selectedGameMode: 'roleta',
      activeRoundMode: 'roleta',
      teams: [
        { name: 'Equipe Azul', colorClass: 'blue', score: 0 },
        { name: 'Equipe Vermelha', colorClass: 'red', score: 0 },
        { name: 'Equipe Amarela', colorClass: 'yellow', score: 0 },
        { name: 'Equipe Verde', colorClass: 'green', score: 0 }
      ],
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
      // Estado do Passa ou Repassa
      prState: {
        stage: 'initial', // 'initial' | 'passed' | 'repassed'
        originalTeamIdx: 0,
        pointValue: 300
      },
      // Estado do Caça-Palavras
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
      finalistIdx: 0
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
      toastTimeout = setTimeout(() => box.classList.add('hidden'), 2900);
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
       TELA 1: CONFIGURAÇÃO DAS EQUIPES (ATÉ 4) E MODALIDADE
       ========================================================================= */
    function renderTeamSetupCards() {
      const grid = document.getElementById('teamsSetupGrid');
      const defaults = [
        { label: 'Equipe Azul', color: 'blue', icon: '🔵' },
        { label: 'Equipe Vermelha', color: 'red', icon: '🔴' },
        { label: 'Equipe Amarela', color: 'yellow', icon: '🟡' },
        { label: 'Equipe Verde', color: 'green', icon: '🟢' }
      ];
      grid.innerHTML = '';
      for (let i = 0; i < State.teamCount; i++) {
        const d = defaults[i];
        const currentVal = State.teams[i]?.name || d.label;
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
      for (let i = 0; i < State.teamCount; i++) {
        const inp = document.getElementById(`teamInput_${i}`);
        if (inp && inp.value.trim()) State.teams[i].name = inp.value.trim();
      }
      State.teamCount = n;
      updateSegActive('teamCountGroup', n);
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
      for (let i = 0; i < State.teamCount; i++) {
        const inp = document.getElementById(`teamInput_${i}`);
        const name = (inp && inp.value.trim()) ? inp.value.trim() : defaultNames[i];
        activeTeams.push({ name, colorClass: colors[i], score: 0 });
      }
      State.teams = activeTeams;
      State.theme = document.getElementById('themeSelect').value;
      State.currentRound = 1;
      State.activeTeamIdx = 0;
      State.usedPuzzleWords.clear();
      State.usedQuizIndexes.clear();

      stopConfetti();
      showScreen('screenGame');
      startCurrentRound();
    }

    function confirmBackToMenu() {
      Sound.click();
      clearInterval(State.finalTimerId);
      stopConfetti();
      showScreen('screenSetup');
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
      State.activeRoundMode = resolveRoundMode();
      const meta = MODE_META[State.activeRoundMode] || MODE_META.roleta;

      document.getElementById('roundIndicator').textContent = `RODADA ${State.currentRound} DE ${State.totalRounds}`;
      document.getElementById('activeModeBadge').textContent = `${meta.icon} Modalidade: ${meta.label}`;

      // Esconde todas as sub-áreas e mostra apenas a da modalidade ativa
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
      teamEl.textContent = `🎯 VEZ DE JOGAR: ${team.name.toUpperCase()}`;
      actionEl.textContent = actionSubtitle;
    }

    function pickPuzzleFromBank(maxLen = 99) {
      let pool = PUZZLE_BANK.filter(p => !State.usedPuzzleWords.has(p.word) && stripAccents(p.word).replace(/[^A-Z]/g, '').length <= maxLen);
      if (State.theme !== 'Todos') {
        const byTheme = pool.filter(p => p.theme === State.theme);
        if (byTheme.length > 0) pool = byTheme;
      }
      if (State.difficulty !== 'Mista') {
        const byDiff = pool.filter(p => p.difficulty === State.difficulty);
        if (byDiff.length > 0) pool = byDiff;
      }
      if (pool.length === 0) {
        State.usedPuzzleWords.clear();
        pool = PUZZLE_BANK.filter(p => stripAccents(p.word).replace(/[^A-Z]/g, '').length <= maxLen);
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      State.usedPuzzleWords.add(chosen.word);
      return chosen;
    }

    function pickQuizQuestionFromBank() {
      let pool = QUIZ_QUESTIONS.map((item, idx) => ({ item, idx }))
        .filter(x => !State.usedQuizIndexes.has(x.idx));
      if (State.theme !== 'Todos') {
        const filtered = pool.filter(x => x.item.theme === State.theme);
        if (filtered.length > 0) pool = filtered;
      }
      if (pool.length === 0) {
        State.usedQuizIndexes.clear();
        pool = QUIZ_QUESTIONS.map((item, idx) => ({ item, idx }));
      }
      const picked = pool[Math.floor(Math.random() * pool.length)];
      State.usedQuizIndexes.add(picked.idx);
      return picked.item;
    }

/* =========================================================================
       TELA 3: GRANDE DESAFIO FINAL (30 SEGUNDOS)
       ========================================================================= */
    function startFinalChallenge() {
      let bestIdx = 0;
      for (let i = 1; i < State.teams.length; i++) {
        if (State.teams[i].score > State.teams[bestIdx].score) bestIdx = i;
      }
      State.finalistIdx = bestIdx;
      const finalist = State.teams[bestIdx];

      State.finalPuzzle = pickPuzzleFromBank();
      const targetWord = State.finalPuzzle.word.toUpperCase();
      const normLetters = [...new Set(stripAccents(targetWord).split('').filter(c => /[A-Z]/.test(c)))];

      const revealCount = Math.max(1, Math.floor(normLetters.length * 0.55));
      const shuffledLetters = [...normLetters].sort(() => Math.random() - 0.5);
      const initialRevealed = new Set(shuffledLetters.slice(0, revealCount));

      showScreen('screenFinal');

      const card = document.getElementById('finalistCard');
      card.className = `finalist-card ${finalist.colorClass}`;
      document.getElementById('finalistName').textContent = finalist.name.toUpperCase();
      document.getElementById('finalistScore').textContent = `${finalist.score.toLocaleString('pt-BR')} PONTOS`;

      document.getElementById('finalCategory').textContent = State.finalPuzzle.category;
      document.getElementById('finalRiddle').textContent = State.finalPuzzle.riddle;
      renderPuzzleTiles('finalTilesWrapper', targetWord, initialRevealed);

      const inp = document.getElementById('finalGuessInput');
      inp.value = '';
      setTimeout(() => inp.focus(), 80);

      State.finalSecondsLeft = 30;
      const timerCircle = document.getElementById('finalTimerCircle');
      timerCircle.classList.remove('urgent');
      timerCircle.textContent = '00:30';

      clearInterval(State.finalTimerId);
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
      const val = document.getElementById('finalGuessInput').value.trim();
      if (!val) return;
      const isRight = stripAccents(val) === stripAccents(State.finalPuzzle.word);
      if (isRight) {
        clearInterval(State.finalTimerId);
        finishFinalChallenge(true);
      } else {
        Sound.wrong();
        showToast('❌ Ainda não é essa palavra! Tente novamente antes do tempo acabar!');
        document.getElementById('finalGuessInput').select();
      }
    }

    function finishFinalChallenge(won) {
      const finalist = State.teams[State.finalistIdx];
      const allLetters = new Set(stripAccents(State.finalPuzzle.word).split('').filter(c => /[A-Z]/.test(c)));
      renderPuzzleTiles('finalTilesWrapper', State.finalPuzzle.word, allLetters);

      if (won) {
        Sound.fanfare();
        finalist.score += 1000;
        showToast(`🏆 INCRÍVEL! ${finalist.name} acertou "${State.finalPuzzle.word}" e ganhou +1.000 PONTOS!`);
      } else {
        Sound.wrong();
        showToast(`⏰ Tempo esgotado! A palavra era "${State.finalPuzzle.word}".`);
      }

      setTimeout(() => showWinnerScreen(), 2200);
    }

    /* =========================================================================
       TELA 4: TELA DE VENCEDOR + CONFETES
       ========================================================================= */
    function showWinnerScreen() {
      Sound.fanfare();
      showScreen('screenWinner');

      const sorted = [...State.teams].sort((a, b) => b.score - a.score);
      const champ = sorted[0];
      const others = sorted.slice(1);

      const podium = document.getElementById('podiumCards');
      podium.innerHTML = `
        <div class="champion-banner ${champ.colorClass}">
          <h3>🥇 ${champ.name.toUpperCase()}</h3>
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
      State.currentRound = 1;
      State.activeTeamIdx = 0;
      showScreen('screenGame');
      startCurrentRound();
    }

    function backToStartScreen() {
      Sound.click();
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
