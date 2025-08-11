    const segments = 8; // кількість сегментів
    const wheel = document.getElementById('wheel');
    const spinBtn = document.getElementById('spinBtn');
    const resetBtn = document.getElementById('resetBtn');
    const log = document.getElementById('log');
    const modal = document.getElementById('modal');
    const modalImg = document.getElementById('modalImg');
    const closeModal = document.getElementById('closeModal');
    const audio = document.getElementById('screamAudio');

    // Функція, щоб розрахувати кут повороту, щоб потрапити на певний сегмент
    function degToLandOnSegment(targetIndex, extraRounds = 6) {
      const segAngle = 360 / segments;
      const targetAngle = targetIndex * segAngle + segAngle / 2;
      const endAngle = (360 - targetAngle) % 360;
      return extraRounds * 360 + endAngle;
    }

    let spinCount = 0;
    let isSpinning = false;

    function spinTo(index, durationMs = 4000) {
      if (isSpinning) return;
      isSpinning = true;
      wheel.style.transition = 'none';
      setTimeout(() => {
        wheel.style.transition = `transform ${durationMs / 1000}s cubic-bezier(.1,.9,.3,1)`;
        const degrees = degToLandOnSegment(index, 7);
        wheel.style.transform = `rotate(${degrees}deg)`;
        setTimeout(() => {
          isSpinning = false;
          wheel.style.transition = 'none';
          handleResult(index);
        }, durationMs + 60);
      }, 20);
    }

    function handleResult(index) {
      if (index === 0) {
        log.textContent = 'Випало: Нічого. Спробуй ще.';
      } else if (index === 4) {
        log.textContent = 'ДЖЕКПОТ! 1,000,000!';
        showWin();
      } else {
        log.textContent = 'Випало: ' + getLabel(index);
      }
    }

    function getLabel(i) {
      const labels = ['Нічого', '10', '50', '100', '1,000,000', 'Lose', 'Try', 'Again'];
      return labels[i] || '';
    }

    function showWin() {
      modal.classList.add('show');
      audio.currentTime = 0;
      audio.play().catch(err => {
        console.warn('Audio play blocked:', err);
      });
    }

    spinBtn.addEventListener('click', () => {
      if (isSpinning) return;
      spinCount++;
      // Чергуємо: непарний - Нічого, парний - Джекпот
      const indexToLand = (spinCount % 2 === 1) ? 0 : 4;
      log.textContent = 'Крутиться...';
      spinTo(indexToLand, 4200);
    });

    resetBtn.addEventListener('click', () => {
      spinCount = 0;
      wheel.style.transform = 'rotate(0deg)';
      log.textContent = 'Скинуто. Готово.';
    });

    closeModal.addEventListener('click', () => {
      modal.classList.remove('show');
      audio.pause();
      audio.currentTime = 0;
    });

    modal.addEventListener('click', e => {
      if (e.target === modal) {
        modal.classList.remove('show');
        audio.pause();
        audio.currentTime = 0;
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        modal.classList.remove('show');
        audio.pause();
        audio.currentTime = 0;
      }
    });