let cards = [];
let firstCard, secondCard;
let lockBoard = false;
let attempts = 0;
let timer;
let seconds = 0;
let gameStarted = false;

document.getElementById("startBtn").addEventListener("click", startGame);

function startGame() {
  const difficulty = document.getElementById("difficulty").value;
  let totalPairs;

  switch (difficulty) {
    case "easy":
      totalPairs = 4;
      break;
    case "medium":
      totalPairs = 6;
      break;
    case "hard":
      totalPairs = 8;
      break;
  }

  // Reset
  resetGame();
  generateBoard(totalPairs);
  startTimer();
}

function generateBoard(pairs) {
  const board = document.getElementById("board");
  const emojis = ['🍎','🍌','🍇','🍓','🍉','🍍','🥝','🍒','🥥','🥑'];
  const selected = emojis.slice(0, pairs);
  const gameCards = [...selected, ...selected].sort(() => 0.5 - Math.random());

  gameCards.forEach(emoji => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.emoji = emoji;
    card.innerText = "";
    card.addEventListener("click", flipCard);
    board.appendChild(card);
  });
}

function flipCard() {
  if (lockBoard || this.classList.contains("flipped")) return;

  this.classList.add("flipped");
  this.innerText = this.dataset.emoji;

  if (!firstCard) {
    firstCard = this;
    return;
  }

  secondCard = this;
  attempts++;
  document.getElementById("attempts").innerText = attempts;
  checkForMatch();
}

function checkForMatch() {
  if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
    disableCards();
    checkWin();
  } else {
    lockBoard = true;
    setTimeout(unflipCards, 1000);
  }
}

function disableCards() {
  firstCard.removeEventListener("click", flipCard);
  secondCard.removeEventListener("click", flipCard);
  resetFlip();
}

function unflipCards() {
  firstCard.classList.remove("flipped");
  secondCard.classList.remove("flipped");
  firstCard.innerText = "";
  secondCard.innerText = "";
  resetFlip();
}

function resetFlip() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

function resetGame() {
  document.getElementById("board").innerHTML = "";
  document.getElementById("attempts").innerText = 0;
  attempts = 0;
  seconds = 0;
  clearInterval(timer);
  document.getElementById("timer").innerText = "00:00";
}

function startTimer() {
  timer = setInterval(() => {
    seconds++;
    const min = String(Math.floor(seconds / 60)).padStart(2, '0');
    const sec = String(seconds % 60).padStart(2, '0');
    document.getElementById("timer").innerText = `${min}:${sec}`;
  }, 1000);
}

function checkWin() {
  const flippedCards = document.querySelectorAll(".card.flipped");
  const totalCards = document.querySelectorAll(".card");

  if (flippedCards.length === totalCards.length) {
    clearInterval(timer);
    saveToRanking();
    alert("Você venceu!");
  }
}

function saveToRanking() {
  const difficulty = document.getElementById("difficulty").value;
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];

  ranking.push({
    difficulty,
    time: seconds,
    attempts
  });

  localStorage.setItem("ranking", JSON.stringify(ranking));
  showRanking();
}

function showRanking() {
  const rankingList = document.getElementById("rankingList");
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];

  rankingList.innerHTML = "";

  ranking
    .sort((a, b) => a.time - b.time)
    .slice(0, 5)
    .forEach((entry, i) => {
      const li = document.createElement("li");
      li.innerText = `${i + 1}. Dificuldade: ${entry.difficulty} | Tempo: ${entry.time}s | Tentativas: ${entry.attempts}`;
      rankingList.appendChild(li);
    });
}

window.addEventListener("load", showRanking);
