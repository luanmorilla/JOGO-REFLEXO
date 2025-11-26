// Jogo de reflexo melhor de 3, automático entre rounds, com confete no final

const clickCircle = document.getElementById("clickCircle");
const startButton = document.getElementById("startButton");
const statusText = document.getElementById("statusText");

const scoreP1El = document.getElementById("scoreP1");
const scoreP2El = document.getElementById("scoreP2");
const currentRoundEl = document.getElementById("currentRound");

const lastYouEl = document.getElementById("lastYou");
const lastOpponentEl = document.getElementById("lastOpponent");

const turnPlayerEl = document.getElementById("turnPlayer");
const matchStatusEl = document.getElementById("matchStatus");
const roundResultsEl = document.getElementById("roundResults");

const roundOverlay = document.getElementById("roundOverlay");
const roundOverlayTitle = document.getElementById("roundOverlayTitle");
const roundOverlayCountdown = document.getElementById("roundOverlayCountdown");
const confettiContainer = document.getElementById("confetti");

// ESTADOS DO JOGO
const TOTAL_ROUNDS = 3;
let currentRound = 1;
let currentPlayer = 1; // 1 ou 2

let scoreP1 = 0;
let scoreP2 = 0;

let gameState = "idle"; // "idle" | "running" | "waiting" | "ready" | "finished"
let reactionStartTime = null;
let timeoutId = null;

// Armazena tempos de cada rodada: times[rodada][jogador]
const times = {};
for (let r = 1; r <= TOTAL_ROUNDS; r++) {
  times[r] = { 1: null, 2: null };
}

// ------------------- UTILIDADES -------------------

function setCircleState(state) {
  clickCircle.classList.remove(
    "circle-idle",
    "circle-waiting",
    "circle-ready",
    "circle-disabled"
  );
  if (state === "idle") clickCircle.classList.add("circle-idle");
  if (state === "waiting") clickCircle.classList.add("circle-waiting");
  if (state === "ready") clickCircle.classList.add("circle-ready");
  if (state === "disabled") clickCircle.classList.add("circle-disabled");
}

function setTurnBadge() {
  if (currentPlayer === 1) {
    turnPlayerEl.textContent = "Vez do Jogador 1";
    turnPlayerEl.classList.remove("badge-p2");
    turnPlayerEl.classList.add("badge-p1");
  } else {
    turnPlayerEl.textContent = "Vez do Jogador 2";
    turnPlayerEl.classList.remove("badge-p1");
    turnPlayerEl.classList.add("badge-p2");
  }
}

function resetMatchStatus() {
  matchStatusEl.textContent = "Partida em andamento";
  matchStatusEl.className = "badge badge-neutral";
}

function updateScoreUI() {
  scoreP1El.textContent = scoreP1;
  scoreP2El.textContent = scoreP2;
  currentRoundEl.textContent = currentRound;
}

function clearTimeoutSafe() {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
}

// confete
function launchConfetti() {
  confettiContainer.innerHTML = "";

  const colors = ["#ff4b9a", "#ffce3a", "#00d37f", "#4bc1ff"];

  for (let i = 0; i < 120; i++) {
    const piece = document.createElement("div");
    piece.classList.add("confetti-piece");
    piece.style.left = Math.random() * 100 + "%";
    piece.style.animationDelay = (Math.random() * 2).toFixed(2) + "s";
    piece.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confettiContainer.appendChild(piece);
  }

  setTimeout(() => {
    confettiContainer.innerHTML = "";
  }, 4500);
}

// texto do round (PRIMEIRO, SEGUNDO, TERCEIRO)
function getRoundName(round) {
  if (round === 1) return "PRIMEIRO ROUND";
  if (round === 2) return "SEGUNDO ROUND";
  if (round === 3) return "TERCEIRO ROUND";
  return `ROUND ${round}`;
}

// overlay de contagem para o próximo round
function showRoundCountdown(round, callback) {
  roundOverlay.classList.remove("hidden");
  roundOverlayTitle.textContent = getRoundName(round);

  let count = 5;
  roundOverlayCountdown.textContent = count;

  const interval = setInterval(() => {
    count -= 1;
    if (count <= 0) {
      clearInterval(interval);
      roundOverlay.classList.add("hidden");
      if (typeof callback === "function") {
        callback();
      }
    } else {
      roundOverlayCountdown.textContent = count;
    }
  }, 800);
}

// ------------------- LÓGICA DO JOGO -------------------

// Início da rodada para o jogador atual
function startTurnForCurrentPlayer() {
  if (gameState === "finished") return;

  gameState = "waiting";
  setCircleState("waiting");
  resetMatchStatus();

  const delay = 1000 + Math.random() * 2000; // 1 a 3 segundos

  if (currentPlayer === 1) {
    statusText.innerHTML =
      `Rodada <strong>${currentRound}</strong> • ` +
      `Jogador <strong>1</strong>, prepare-se... não clique até ficar ` +
      `<span class="green">VERDE</span>.`;
  } else {
    statusText.innerHTML =
      `Rodada <strong>${currentRound}</strong> • ` +
      `Jogador <strong>2</strong>, prepare-se... não clique até ficar ` +
      `<span class="green">VERDE</span>.`;
  }

  timeoutId = setTimeout(() => {
    if (gameState === "finished") return;
    gameState = "ready";
    reactionStartTime = performance.now();
    setCircleState("ready");
    statusText.innerHTML =
      `AGORA! ⚡ Jogador <strong>${currentPlayer}</strong>, clique o mais rápido possível!`;
  }, delay);
}

// Quando o círculo é clicado
function handleCircleClick() {
  if (gameState === "idle" || gameState === "finished") {
    return;
  }

  // Clicou antes da hora
  if (gameState === "waiting") {
    clearTimeoutSafe();
    gameState = "running";
    times[currentRound][currentPlayer] = null; // jogada inválida

    statusText.innerHTML =
      `⛔ Jogador <strong>${currentPlayer}</strong> clicou ANTES de ficar verde. ` +
      `Esta jogada foi inválida.`;

    if (currentPlayer === 1) {
      lastYouEl.textContent = "--";
    } else {
      lastOpponentEl.textContent = "--";
    }

    endTurn();
    return;
  }

  // Clique válido
  if (gameState === "ready") {
    const now = performance.now();
    const reaction = Math.round(now - reactionStartTime);
    clearTimeoutSafe();
    gameState = "running";

    times[currentRound][currentPlayer] = reaction;

    if (currentPlayer === 1) {
      lastYouEl.textContent = reaction;
      statusText.innerHTML =
        `✅ Jogador 1 reagiu em <strong>${reaction} ms</strong>. ` +
        `Agora é a vez do Jogador 2.`;
    } else {
      lastOpponentEl.textContent = reaction;
      statusText.innerHTML =
        `✅ Jogador 2 reagiu em <strong>${reaction} ms</strong>. ` +
        `Vamos ver quem ganhou a rodada...`;
    }

    endTurn();
  }
}

// Encerrar turno do jogador atual
function endTurn() {
  setCircleState("idle");

  if (currentPlayer === 1) {
    // Passa vez para o Jogador 2 na mesma rodada
    currentPlayer = 2;
    setTurnBadge();

    setTimeout(() => {
      if (gameState === "finished") return;
      startTurnForCurrentPlayer();
    }, 1200);

    return;
  }

  // Jogador 2 terminou → fechar a rodada
  decideRoundWinner();
}

// Decide vencedor da rodada e atualiza UI
function decideRoundWinner() {
  const t1 = times[currentRound][1];
  const t2 = times[currentRound][2];

  let winnerText = "";
  let winner = 0; // 0 empate, 1 J1, 2 J2

  if (t1 === null && t2 === null) {
    winnerText = "Ninguém venceu (ambos clicaram antes da hora).";
    winner = 0;
  } else if (t1 !== null && t2 === null) {
    winnerText = "Jogador 1 venceu (Jogador 2 errou a jogada).";
    winner = 1;
  } else if (t1 === null && t2 !== null) {
    winnerText = "Jogador 2 venceu (Jogador 1 errou a jogada).";
    winner = 2;
  } else if (t1 < t2) {
    winnerText = `Jogador 1 venceu por ${t1} ms contra ${t2} ms.`;
    winner = 1;
  } else if (t2 < t1) {
    winnerText = `Jogador 2 venceu por ${t2} ms contra ${t1} ms.`;
    winner = 2;
  } else {
    winnerText = `Empate! Ambos fizeram ${t1} ms.`;
    winner = 0;
  }

  if (winner === 1) {
    scoreP1 += 1;
  } else if (winner === 2) {
    scoreP2 += 1;
  }

  updateScoreUI();
  addRoundResultRow(t1, t2, winner);

  if (winner === 0) {
    matchStatusEl.textContent = `Rodada ${currentRound}: Empate`;
    matchStatusEl.className = "badge round-draw";
  } else {
    matchStatusEl.textContent = `Rodada ${currentRound}: Venceu Jogador ${winner}`;
    matchStatusEl.className = "badge badge-win";
  }

  statusText.innerHTML = winnerText;

  // Verifica se acabou a partida (melhor de 3)
  if (scoreP1 === 2 || scoreP2 === 2 || currentRound === TOTAL_ROUNDS) {
    setTimeout(() => {
      finishMatch();
    }, 1400);
  } else {
    // Próxima rodada com contagem "SEGUNDO ROUND 5 4 3 2 1..."
    currentRound += 1;
    currentPlayer = 1;
    setTurnBadge();
    updateScoreUI();

    showRoundCountdown(currentRound, () => {
      if (gameState !== "finished") {
        startTurnForCurrentPlayer();
      }
    });
  }
}

// Adiciona linha no resumo de rodadas
function addRoundResultRow(t1, t2, winner) {
  const row = document.createElement("div");
  row.classList.add("round-row");

  const r = document.createElement("span");
  r.textContent = currentRound;

  const p1 = document.createElement("span");
  p1.textContent = t1 === null ? "--" : `${t1} ms`;

  const p2 = document.createElement("span");
  p2.textContent = t2 === null ? "--" : `${t2} ms`;

  const w = document.createElement("span");
  if (winner === 0) {
    w.textContent = "Empate";
    w.classList.add("round-draw");
  } else if (winner === 1) {
    w.textContent = "Jogador 1";
    w.classList.add("round-winner");
  } else {
    w.textContent = "Jogador 2";
    w.classList.add("round-winner");
  }

  row.appendChild(r);
  row.appendChild(p1);
  row.appendChild(p2);
  row.appendChild(w);
  roundResultsEl.appendChild(row);
}

// Finaliza a partida (melhor de 3)
function finishMatch() {
  gameState = "finished";
  setCircleState("disabled");
  startButton.disabled = false;
  startButton.textContent = "REINICIAR PARTIDA";

  let finalText = "";
  if (scoreP1 > scoreP2) {
    finalText =
      `🏆 Jogador 1, <strong>VOCÊ GANHOU! PARABÉNS!</strong><br>` +
      `Placar final: <strong>${scoreP1} x ${scoreP2}</strong>.`;
    matchStatusEl.textContent = "Partida encerrada • Venceu Jogador 1";
    matchStatusEl.className = "badge badge-win";
  } else if (scoreP2 > scoreP1) {
    finalText =
      `🏆 Jogador 2, <strong>VOCÊ GANHOU! PARABÉNS!</strong><br>` +
      `Placar final: <strong>${scoreP2} x ${scoreP1}</strong>.`;
    matchStatusEl.textContent = "Partida encerrada • Venceu Jogador 2";
    matchStatusEl.className = "badge badge-win";
  } else {
    finalText =
      `🤝 Partida encerrada: <strong>empate</strong> em ` +
      `<strong>${scoreP1} x ${scoreP2}</strong>.`;
    matchStatusEl.textContent = "Partida encerrada • Empate";
    matchStatusEl.className = "badge round-draw";
  }

  statusText.innerHTML =
    finalText +
    `<br/><br/>Toque em <strong>REINICIAR PARTIDA</strong> para jogar novamente.`;

  launchConfetti();
}

// Reinicia tudo
function resetGame() {
  clearTimeoutSafe();
  gameState = "idle";
  currentRound = 1;
  currentPlayer = 1;
  scoreP1 = 0;
  scoreP2 = 0;

  for (let r = 1; r <= TOTAL_ROUNDS; r++) {
    times[r] = { 1: null, 2: null };
  }

  lastYouEl.textContent = "--";
  lastOpponentEl.textContent = "--";

  roundResultsEl.innerHTML = "";
  setCircleState("idle");
  setTurnBadge();
  matchStatusEl.textContent = "Partida aguardando início";
  matchStatusEl.className = "badge badge-neutral";
  updateScoreUI();

  startButton.disabled = false;
  startButton.textContent = "COMEÇAR PARTIDA";

  statusText.innerHTML =
    `Toque em <strong>COMEÇAR PARTIDA</strong>. ` +
    `O jogo vai rodar sozinho a melhor de 3 entre Jogador 1 e Jogador 2.`;
}

// Eventos
startButton.addEventListener("click", () => {
  if (gameState === "running" || gameState === "waiting" || gameState === "ready") {
    return;
  }

  if (gameState === "finished" || gameState === "idle") {
    resetGame();
  }

  gameState = "running";
  startButton.disabled = true;
  startButton.textContent = "PARTIDA EM ANDAMENTO";

  // Primeira rodada começa sem contagem, vai direto
  setTimeout(() => {
    startTurnForCurrentPlayer();
  }, 700);
});

clickCircle.addEventListener("click", handleCircleClick);

// Estado inicial
resetGame();
