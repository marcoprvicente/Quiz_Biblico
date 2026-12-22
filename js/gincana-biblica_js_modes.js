/* =========================================================================
       MODALIDADE 2 & 4: QUIZ BÍBLICO E PASSA OU REPASSA
       ========================================================================= */
    function loadQuizRound(isPassaRepassa) {
      const qObj = pickQuizQuestionFromBank();
      State.currentQuizObj = qObj;

      const catEl = document.getElementById('qpCategory');
      const qTextEl = document.getElementById('qpQuestionText');
      const statusBox = document.getElementById('qpPassaStatus');
      const decisionBox = document.getElementById('passaRepassaDecisionBox');
      const optsGrid = document.getElementById('qpOptionsGrid');
      const fbBox = document.getElementById('qpFeedbackBox');

      fbBox.classList.add('hidden');
      optsGrid.innerHTML = '';

      if (!isPassaRepassa) {
        // Modo Quiz Bíblico Direto
        catEl.textContent = `⚡ QUIZ BÍBLICO • ${qObj.theme.toUpperCase()}`;
        qTextEl.textContent = qObj.q;
        statusBox.classList.add('hidden');
        decisionBox.classList.add('hidden');

        setTurnHighlight(State.activeTeamIdx, 'Responda à pergunta abaixo! (Valendo +300 pontos)');
        renderQpOptions(300);
      } else {
        // Modo Passa ou Repassa
        State.prState = {
          stage: 'initial',
          originalTeamIdx: State.activeTeamIdx,
          pointValue: 300
        };
        const nextIdx = (State.activeTeamIdx + 1) % State.teams.length;
        const nextTeam = State.teams[nextIdx];

        catEl.textContent = `🔔 PASSA OU REPASSA • ${qObj.theme.toUpperCase()}`;
        qTextEl.textContent = qObj.q;

        statusBox.classList.remove('hidden');
        statusBox.textContent = `💰 Valendo 300 pontos! A equipe da vez decide: Responde ou Passa para ${nextTeam.name}?`;

        decisionBox.classList.remove('hidden');
        document.getElementById('btnPrAnswer').classList.remove('hidden');
        document.getElementById('btnPrPass').classList.remove('hidden');
        document.getElementById('btnPrPass').textContent = `➡️ Passar para ${nextTeam.name}`;
        document.getElementById('btnPrRepass').classList.add('hidden');

        setTurnHighlight(State.activeTeamIdx, `Valendo 300 pts — Escolha: Responder Agora ou Passar para ${nextTeam.name}!`);
      }
    }

    function handlePassAction() {
      Sound.click();
      const nextIdx = (State.activeTeamIdx + 1) % State.teams.length;
      State.activeTeamIdx = nextIdx;
      State.prState.stage = 'passed';
      renderScoreboards();

      const currTeam = State.teams[State.activeTeamIdx];
      const origTeam = State.teams[State.prState.originalTeamIdx];

      const statusBox = document.getElementById('qpPassaStatus');
      statusBox.textContent = `⏭️ Passou para ${currTeam.name}! Responda agora por 300 pts ou Repasse para ${origTeam.name} por 600 pts!`;

      document.getElementById('btnPrPass').classList.add('hidden');
      const btnRepass = document.getElementById('btnPrRepass');
      btnRepass.classList.remove('hidden');
      btnRepass.textContent = `🔥 Repassar para ${origTeam.name} (600 pts!)`;

      setTurnHighlight(State.activeTeamIdx, `Recebeu a pergunta! Responda (300 pts) ou Repasse para ${origTeam.name} (600 pts)!`);
    }

    function handleRepassAction() {
      Sound.click();
      State.activeTeamIdx = State.prState.originalTeamIdx;
      State.prState.stage = 'repassed';
      State.prState.pointValue = 600;
      renderScoreboards();

      const currTeam = State.teams[State.activeTeamIdx];
      const statusBox = document.getElementById('qpPassaStatus');
      statusBox.textContent = `🔥 REPASSOU! ${currTeam.name} precisa responder agora valendo o DOBRO (+600 pontos)!`;

      document.getElementById('passaRepassaDecisionBox').classList.add('hidden');
      setTurnHighlight(State.activeTeamIdx, '🔥 REPASSADA! Responda agora valendo 600 pontos!');
      renderQpOptions(600);
    }

    function revealPassaRepassaOptions() {
      Sound.click();
      document.getElementById('passaRepassaDecisionBox').classList.add('hidden');
      setTurnHighlight(State.activeTeamIdx, `Escolha a alternativa correta! (Valendo ${State.prState.pointValue} pontos)`);
      renderQpOptions(State.prState.pointValue);
    }

    function renderQpOptions(ptsValue) {
      const qObj = State.currentQuizObj;
      const letters = ['A', 'B', 'C', 'D'];
      const shuffled = [...qObj.options].sort(() => Math.random() - 0.5);
      const grid = document.getElementById('qpOptionsGrid');

      grid.innerHTML = shuffled.map((opt, idx) => `
        <button type="button" class="stage-opt-btn"
          onclick="submitQpAnswer(this, '${opt.replace(/'/g, "\\'")}', '${qObj.answer.replace(/'/g, "\\'")}', ${ptsValue})">
          <span class="stage-opt-letter">${letters[idx]}</span>
          <span>${opt}</span>
        </button>
      `).join('');
    }

    function submitQpAnswer(btn, selected, correct, ptsValue) {
      document.querySelectorAll('#qpOptionsGrid .stage-opt-btn').forEach(b => b.disabled = true);
      const team = State.teams[State.activeTeamIdx];
      const fbBox = document.getElementById('qpFeedbackBox');
      const fbText = document.getElementById('qpFeedbackText');

      if (selected === correct) {
        Sound.correct();
        btn.classList.add('correct-opt');
        team.score += ptsValue;
        renderScoreboards();
        fbText.style.color = '#86efac';
        fbText.textContent = `✅ Resposta Certa! +${ptsValue} pontos para ${team.name}!`;
      } else {
        Sound.wrong();
        btn.classList.add('wrong-opt');
        // Destaca a correta
        document.querySelectorAll('#qpOptionsGrid .stage-opt-btn').forEach(b => {
          if (b.textContent.includes(correct)) b.classList.add('correct-opt');
        });
        fbText.style.color = '#fca5a5';
        fbText.textContent = `❌ Resposta Incorreta! A resposta certa era: ${correct}.`;
      }

      fbBox.classList.remove('hidden');
    }

    function advanceAfterQuizOrPassa() {
      Sound.click();
      advanceToNextRoundOrFinal();
    }

    /* =========================================================================
       MODALIDADE 3: CAÇA-PALAVRAS BÍBLICO
       ========================================================================= */
    function loadWordSearchRound() {
      // Escolhe palavras de até 10 letras para caber perfeitamente no quadro 10x10
      const puzzle = pickPuzzleFromBank(10);
      State.currentPuzzle = puzzle;

      const cleanWord = stripAccents(puzzle.word).replace(/[^A-Z]/g, '');
      const size = 10;
      const grid = Array.from({ length: size }, () => Array(size).fill(''));

      // Direções possíveis: horizontal (0,1), vertical (1,0), diagonal (1,1)
      const dirs = [
        [0, 1],
        [1, 0],
        [1, 1]
      ];
      let placed = false;
      let targetCells = [];

      for (let attempt = 0; attempt < 150 && !placed; attempt++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        const maxR = dr === 0 ? size - 1 : size - cleanWord.length;
        const maxC = dc === 0 ? size - 1 : size - cleanWord.length;
        if (maxR < 0 || maxC < 0) continue;

        const r0 = Math.floor(Math.random() * (maxR + 1));
        const c0 = Math.floor(Math.random() * (maxC + 1));

        targetCells = [];
        for (let k = 0; k < cleanWord.length; k++) {
          const rr = r0 + dr * k;
          const cc = c0 + dc * k;
          grid[rr][cc] = cleanWord[k];
          targetCells.push(`${rr},${cc}`);
        }
        placed = true;
      }

      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!grid[r][c]) {
            grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
          }
        }
      }

      State.wsState = {
        size,
        grid,
        targetWordClean: cleanWord,
        targetCells,
        selectedCells: [],
        found: false,
        hintUsed: false
      };

      document.getElementById('wsCategory').textContent = `🔍 CAÇA-PALAVRAS • ${puzzle.category}`;
      document.getElementById('wsRiddle').textContent = puzzle.riddle;
      const hintBox = document.getElementById('wsHintBox');
      hintBox.classList.add('hidden');
      hintBox.textContent = '';
      document.getElementById('btnWsHint').disabled = false;

      renderScoreboards();
      renderPuzzleTiles('wsWordMask', puzzle.word, new Set());
      renderWordSearchGrid();
      setTurnHighlight(State.activeTeamIdx, `Encontre a palavra de ${cleanWord.length} letras no quadro! (+400 pontos)`);
    }

    function renderWordSearchGrid() {
      const container = document.getElementById('wsGridContainer');
      const { size, grid, selectedCells, found, targetCells } = State.wsState;
      const selSet = new Set(selectedCells);
      const foundSet = found ? new Set(targetCells) : new Set();

      let html = '';
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const key = `${r},${c}`;
          let cls = 'ws-cell';
          if (foundSet.has(key)) cls += ' found';
          else if (selSet.has(key)) cls += ' selected';
          html += `<button type="button" class="${cls}" onclick="handleWsCellClick(${r}, ${c})">${grid[r][c]}</button>`;
        }
      }
      container.innerHTML = html;
    }

    function handleWsCellClick(r, c) {
      if (State.wsState.found) return;
      Sound.tick();
      const key = `${r},${c}`;
      const sel = State.wsState.selectedCells;

      // Suporta clique na primeira e última letra da palavra OU clique sequencial
      if (sel.length === 1 && sel[0] !== key) {
        const [r1, c1] = sel[0].split(',').map(Number);
        const dr = Math.sign(r - r1);
        const dc = Math.sign(c - c1);
        const stepsR = Math.abs(r - r1);
        const stepsC = Math.abs(c - c1);
        if ((dr === 0 || dc === 0 || stepsR === stepsC)) {
          const steps = Math.max(stepsR, stepsC);
          const lineCells = [];
          for (let k = 0; k <= steps; k++) {
            lineCells.push(`${r1 + dr * k},${c1 + dc * k}`);
          }
          const lineWord = lineCells.map(cellKey => {
            const [rr, cc] = cellKey.split(',').map(Number);
            return State.wsState.grid[rr][cc];
          }).join('');

          if (lineWord === State.wsState.targetWordClean) {
            State.wsState.selectedCells = lineCells;
            completeWordSearchSuccess();
            return;
          }
        }
      }

      if (sel.includes(key)) {
        State.wsState.selectedCells = sel.filter(x => x !== key);
      } else {
        State.wsState.selectedCells.push(key);
      }

      renderWordSearchGrid();

      // Verifica se as células selecionadas formam a palavra exata
      const formedWord = State.wsState.selectedCells.map(cellKey => {
        const [rr, cc] = cellKey.split(',').map(Number);
        return State.wsState.grid[rr][cc];
      }).join('');

      if (formedWord === State.wsState.targetWordClean) {
        completeWordSearchSuccess();
      } else if (State.wsState.selectedCells.length >= State.wsState.targetWordClean.length) {
        // Se selecionou letras demais sem acertar, reseta suavemente
        setTimeout(() => {
          if (!State.wsState.found) {
            State.wsState.selectedCells = [key];
            renderWordSearchGrid();
          }
        }, 280);
      }
    }

    function completeWordSearchSuccess() {
      Sound.fanfare();
      State.wsState.found = true;
      renderWordSearchGrid();

      const allLetters = new Set(State.wsState.targetWordClean.split(''));
      renderPuzzleTiles('wsWordMask', State.currentPuzzle.word, allLetters);

      const team = State.teams[State.activeTeamIdx];
      team.score += 400;
      renderScoreboards();
      showToast(`🎉 ${team.name} encontrou "${State.currentPuzzle.word}" (+400 pontos)!`);

      setTimeout(() => advanceToNextRoundOrFinal(), 2200);
    }

    function clearWsSelection() {
      if (State.wsState.found) return;
      Sound.click();
      State.wsState.selectedCells = [];
      renderWordSearchGrid();
    }

    function revealWsHint() {
      if (State.wsState.hintUsed || State.wsState.found) return;
      Sound.click();
      const team = State.teams[State.activeTeamIdx];
      team.score = Math.max(0, team.score - 100);
      renderScoreboards();
      State.wsState.hintUsed = true;
      document.getElementById('btnWsHint').disabled = true;

      const firstCell = State.wsState.targetCells[0];
      const [r0, c0] = firstCell.split(',').map(Number);
      const hintBox = document.getElementById('wsHintBox');
      hintBox.textContent = `💡 Pista: ${State.currentPuzzle.hint} (Começa na Linha ${r0 + 1}, Coluna ${c0 + 1})`;
      hintBox.classList.remove('hidden');
    }

    function passWsTurn() {
      if (State.wsState.found) return;
      Sound.wrong();
      State.wsState.selectedCells = [];
      State.activeTeamIdx = (State.activeTeamIdx + 1) % State.teams.length;
      renderScoreboards();
      renderWordSearchGrid();
      setTurnHighlight(State.activeTeamIdx, `Vez passada! Encontre a palavra de ${State.wsState.targetWordClean.length} letras (+400 pts)!`);
      showToast(`⏭️ Vez passada para ${State.teams[State.activeTeamIdx].name}!`);
    }

    /* =========================================================================
       MODAL DE QUIZ RELÂMPAGO (CASA DA ROLETA)
       ========================================================================= */
    function openQuizModal() {
      const qObj = pickQuizQuestionFromBank();
      document.getElementById('quizModalQuestion').textContent = qObj.q;
      document.getElementById('quizFeedbackArea').classList.add('hidden');

      const shuffled = [...qObj.options].sort(() => Math.random() - 0.5);
      const grid = document.getElementById('quizOptionsGrid');
      grid.innerHTML = shuffled.map(opt => `
        <button type="button" class="quiz-opt-btn" onclick="answerQuizQuestion(this, '${opt.replace(/'/g, "\\'")}', '${qObj.answer.replace(/'/g, "\\'")}')">
          ${opt}
        </button>
      `).join('');

      document.getElementById('quizModal').classList.remove('hidden');
    }

    let quizAnsweredCorrectly = false;
    function answerQuizQuestion(btn, selected, correct) {
      document.querySelectorAll('.quiz-opt-btn').forEach(b => b.disabled = true);
      const team = State.teams[State.activeTeamIdx];
      const fb = document.getElementById('quizFeedbackText');

      if (selected === correct) {
        Sound.correct();
        btn.classList.add('correct-opt');
        team.score += 400;
        renderScoreboards();
        quizAnsweredCorrectly = true;
        fb.style.color = '#86efac';
        fb.textContent = `✅ Resposta certa! +400 pontos para ${team.name} e pode girar novamente!`;
      } else {
        Sound.wrong();
        btn.classList.add('wrong-opt');
        quizAnsweredCorrectly = false;
        fb.style.color = '#fca5a5';
        fb.textContent = `❌ Resposta incorreta! A resposta certa era: ${correct}. Passa a vez!`;
      }
      document.getElementById('quizFeedbackArea').classList.remove('hidden');
    }

    function closeQuizModal() {
      document.getElementById('quizModal').classList.add('hidden');
      if (quizAnsweredCorrectly) {
        document.getElementById('btnSpinWheel').disabled = false;
        updateTurnPromptRoleta();
      } else {
        nextTeamTurnRoleta();
      }
    }
