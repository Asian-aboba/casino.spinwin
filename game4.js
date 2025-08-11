 (function () {
      // DOM
      const balanceEl = document.getElementById('balance');
      const betEl = document.getElementById('bet');
      const dealBtn = document.getElementById('dealBtn');
      const hitBtn = document.getElementById('hitBtn');
      const standBtn = document.getElementById('standBtn');
      const resetBtn = document.getElementById('resetBtn');
      const dealerCardsEl = document.getElementById('dealerCards');
      const playerCardsEl = document.getElementById('playerCards');
      const dealerValueEl = document.getElementById('dealerValue');
      const playerValueEl = document.getElementById('playerValue');
      const gameMessage = document.getElementById('gameMessage');
      const historyEl = document.getElementById('history');

      // State
      let balance = 10000;
      let deck = [];
      let dealer = [];
      let player = [];
      let hiddenDealerCard = null;
      let currentBet = 0;
      let inRound = false;

      const suits = ['♠', '♥', '♦', '♣'];
      const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

      function updateBalance() {
        balanceEl.textContent = balance;
      }

      function logHistory(txt) {
        const time = new Date().toLocaleTimeString();
        historyEl.innerHTML = `<div style="margin-bottom:6px">[${time}] ${txt}</div>` + historyEl.innerHTML;
      }

      function createDeck() {
        const d = [];
        for (const s of suits) {
          for (const r of ranks) {
            d.push({ suit: s, rank: r });
          }
        }
        return d;
      }

      function shuffle(a) {
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
      }

      function cardElement(c) {
        const el = document.createElement('div');
        el.className = 'card';
        if (c.suit === '♥' || c.suit === '♦') {
          el.classList.add('red');
        }
        el.innerHTML = `<div>${c.rank}</div><div class="suit">${c.suit}</div>`;
        return el;
      }

      function valueOfCard(c) {
        if (c.rank === 'A') return 11;
        if (['J', 'Q', 'K'].includes(c.rank)) return 10;
        return parseInt(c.rank, 10);
      }

      function handValue(hand) {
        let total = 0;
        let aces = 0;
        for (const c of hand) {
          total += valueOfCard(c);
          if (c.rank === 'A') aces++;
        }
        while (total > 21 && aces > 0) {
          total -= 10;
          aces--;
        }
        return total;
      }

      function render() {
        dealerCardsEl.innerHTML = '';
        playerCardsEl.innerHTML = '';

        for (let i = 0; i < dealer.length; i++) {
          const c = dealer[i];
          if (i === 0 && inRound && hiddenDealerCard) {
            // Сховати першу карту дилера
            const back = document.createElement('div');
            back.className = 'card';
            back.textContent = '🂠';
            dealerCardsEl.appendChild(back);
          } else {
            dealerCardsEl.appendChild(cardElement(c));
          }
        }

        for (const c of player) {
          playerCardsEl.appendChild(cardElement(c));
        }

        dealerValueEl.textContent = inRound && hiddenDealerCard ? '??' : dealer.length ? handValue(dealer) : '—';
        playerValueEl.textContent = player.length ? handValue(player) : '—';
      }

      function disableControlsDuringRound(disabled) {
        dealBtn.disabled = disabled;
        hitBtn.disabled = !disabled;
        standBtn.disabled = !disabled;

        if (disabled) {
          hitBtn.classList.remove('ghost');
          standBtn.classList.remove('ghost');
        } else {
          hitBtn.classList.add('ghost');
          standBtn.classList.add('ghost');
        }
      }

      function startRound() {
        if (inRound) return;
        const bet = Number(betEl.value) || 0;
        if (!Number.isInteger(bet) || bet <= 0) {
          alert('Вкажи коректну ставку (ціле число > 0).');
          return;
        }
        if (bet > balance) {
          alert('Недостатній баланс для цієї ставки.');
          return;
        }

        currentBet = bet;
        balance -= currentBet;
        updateBalance();

        deck = createDeck();
        shuffle(deck);
        dealer = [];
        player = [];
        hiddenDealerCard = true;
        inRound = true;
        gameMessage.textContent = 'Гра розпочата — твій хід: Hit або Stand.';
        disableControlsDuringRound(true);

        // Роздати карти
        player.push(deck.pop());
        dealer.push(deck.pop()); // карта дилера (відкрита)
        player.push(deck.pop());
        dealer.push(deck.pop()); // карта дилера (прихована)

        render();

        // Перевірка на негайний блекджек у гравця
        const pVal = handValue(player);
        if (pVal === 21) {
          revealDealerAndSettle(true);
        }
      }

      function playerHit() {
        if (!inRound) return;
        player.push(deck.pop());
        render();
        const pv = handValue(player);
        if (pv > 21) {
          revealDealerAndSettle(false, 'bust');
        }
      }

      function playerStand() {
        if (!inRound) return;
        revealDealerAndSettle();
      }

      function revealDealerAndSettle(isImmediateBlackjack = false, reason = '') {
        hiddenDealerCard = false;
        render();

        let dv = handValue(dealer);
        while (dv < 17) {
          dealer.push(deck.pop());
          dv = handValue(dealer);
        }
        render();

        const pv = handValue(player);
        const finalDv = handValue(dealer);

        let resultText = '';
        let outcome = '';

        if (reason === 'bust') {
          outcome = 'lose';
          resultText = `Ти перебрав (${pv}). Програш.`;
        } else if (isImmediateBlackjack) {
          if (finalDv === 21 && dealer.length === 2) {
            outcome = 'push';
            resultText = 'Нічия — обидва блекджек.';
          } else {
            outcome = 'win';
            resultText = 'Блекджек! Ти виграв!';
          }
        } else {
          if (pv > 21) {
            outcome = 'lose';
            resultText = `Ти перебрав (${pv}) — програш.`;
          } else if (finalDv > 21) {
            outcome = 'win';
            resultText = `Дилер перебрав (${finalDv}) — ти виграв!`;
          } else if (pv > finalDv) {
            outcome = 'win';
            resultText = `Твій ${pv} > дилера ${finalDv} — виграш.`;
          } else if (pv < finalDv) {
            outcome = 'lose';
            resultText = `Твій ${pv} < дилера ${finalDv} — програш.`;
          } else {
            outcome = 'push';
            resultText = `Нічия: ${pv} = ${finalDv} — ставку повернуто.`;
          }
        }

        if (outcome === 'win') {
          balance += currentBet * 2;
          updateBalance();
          gameMessage.innerHTML = `<strong style="color:#8ff0a1">Виграв! 🎉</strong> ${resultText} Ти отримав ${currentBet * 2}₴.`;
          logHistory(`Виграш: ставка ${currentBet} → отримано ${currentBet * 2}`);
        } else if (outcome === 'push') {
          balance += currentBet;
          updateBalance();
          gameMessage.innerHTML = `<strong style="color:#ffd166">Нічия.</strong> ${resultText}`;
          logHistory(`Нічия: ставка ${currentBet} повернена`);
        } else {
          gameMessage.innerHTML = `<strong style="color:#ff8a8a">Програш.</strong> ${resultText}`;
          logHistory(`Програш: ставка ${currentBet} втрачена`);
        }

        inRound = false;
        currentBet = 0;
        disableControlsDuringRound(false);
      }

      function resetGame() {
        if (inRound && !confirm('Раунд ще не завершений. Скинути?')) return;
        deck = [];
        dealer = [];
        player = [];
        hiddenDealerCard = null;
        inRound = false;
        currentBet = 0;
        gameMessage.textContent = 'Готово. Встав ставку і натисни Роздати.';
        dealerCardsEl.innerHTML = '';
        playerCardsEl.innerHTML = '';
        dealerValueEl.textContent = '—';
        playerValueEl.textContent = '—';
        disableControlsDuringRound(false);
      }

      dealBtn.addEventListener('click', startRound);
      hitBtn.addEventListener('click', playerHit);
      standBtn.addEventListener('click', playerStand);
      resetBtn.addEventListener('click', resetGame);

      updateBalance();
      render();
    })();