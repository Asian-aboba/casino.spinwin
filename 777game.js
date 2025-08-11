// --- Функції для роботи з куками ---
function setCookie(name, value, days = 365) {
  const expires = new Date(Date.now() + days*24*60*60*1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

function getCookie(name) {
  const cookies = document.cookie.split('; ').reduce((acc, cur) => {
    const [k,v] = cur.split('=');
    acc[k] = decodeURIComponent(v);
    return acc;
  }, {});
  return cookies[name] || null;
}

// --- Оновлення балансу на сторінці ---
function updateBalanceDisplay() {
  const balanceEl = document.getElementById('balance');
  let balance = parseFloat(getCookie('balance')) || 0;
  const currency = getCookie('currency') || 'грн';
  balanceEl.textContent = `${balance.toFixed(2)} ${currency}`;
}

// --- Основні змінні ---
const spinBtn = document.getElementById("spin-btn");
const depositBtn = document.getElementById("deposit-btn");
const depositModal = document.getElementById("deposit-modal");
const closeModalBtn = document.getElementById("close-modal");
const bigMessage = document.getElementById("big-message");
const resultText = document.getElementById("result");
const winOverlay = document.getElementById("win-overlay");
const columns = document.querySelectorAll(".reel-column");

// Символи для слотів
const symbols = [
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQiHZr0ItiTf7uWb5RGjuzqJ4drlqzw2j8xnsAymQ8zTwQUC8FBC4WsyV7j2U69BIceG5U&usqp=CAU",
  "https://cdn-icons-png.flaticon.com/128/3521/3521726.png",
  "https://cdn-icons-png.flaticon.com/128/11159/11159127.png",
  "https://cdn-icons-png.flaticon.com/128/2001/2001386.png",
];

let spinning = false;

// Функція генерації випадкового символу
function getRandomSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

// Функція спіна
function spin() {
  if (spinning) return; // Не даємо спамити кнопку
  spinning = true;
  spinBtn.disabled = true;
  depositBtn.style.display = "none";
  winOverlay.style.display = "none";
  bigMessage.style.display = "none";
  depositModal.classList.remove("show");

  let balance = parseFloat(getCookie('balance')) || 0;
  const currency = getCookie('currency') || 'грн';


  balance -= 10000;
  setCookie('balance', balance);
  setCookie('currency', currency);
  updateBalanceDisplay();

  resultText.textContent = "Крутиться... 🎲";

  let spinFrames = 20;
  let currentFrame = 0;
  let interval = 30;

  function spinStep() {
    columns.forEach(col => {
      const slots = col.querySelectorAll(".slot");
      slots.forEach(slot => {
        slot.src = getRandomSymbol();
      });
    });

    currentFrame++;

    if (currentFrame >= spinFrames) {
      const results = [];
      columns.forEach(col => {
        const middleSlot = col.querySelector(".middle");
        results.push(middleSlot.src);
      });

      if (results[0] === results[1] && results[1] === results[2]) {
        resultText.textContent = "🎉 Вітаємо! Три однакових! Ти виграв!";
        winOverlay.style.display = "block";

        // Додаємо виграш до балансу
        balance += 30000;
        setCookie('balance', balance);
        updateBalanceDisplay();
        depositBtn.style.display = "none";
      } else {
        resultText.textContent = "😢 Спробуй ще!";
        depositBtn.style.display = "inline-block";
      }

      spinning = false;
      spinBtn.disabled = false;
    } else {
      interval += 15;
      setTimeout(spinStep, interval);
    }
  }

  spinStep();
}

// Відкриваємо модалку по кнопці "Додеп"
depositBtn.addEventListener("click", () => {
  depositModal.classList.add("show");
  bigMessage.style.display = "none";
});

// Закриваємо модалку по кнопці "Закрити" і показуємо скример
closeModalBtn.addEventListener("click", () => {
  depositModal.classList.remove("show");
  bigMessage.style.display = "flex";
});

// Запускаємо спін при кліку на кнопку
spinBtn.addEventListener("click", spin);

// Ініціалізуємо баланс при завантаженні
window.addEventListener('load', () => {
  if (!getCookie('balance')) setCookie('balance', '50000'); // стартовий баланс
  if (!getCookie('currency')) setCookie('currency', 'грн');
  updateBalanceDisplay();
});

const screamAudio = document.querySelector("#big-message audio");

closeModalBtn.addEventListener("click", () => {
  depositModal.classList.remove("show");
  bigMessage.style.display = "flex";

  screamAudio.currentTime = 0; // Почати спочатку
  screamAudio.play().catch(e => console.log("Не вдалося відтворити аудіо:", e));

  setTimeout(() => {
    bigMessage.style.display = "none";
    screamAudio.pause();
  }, 5000);
});