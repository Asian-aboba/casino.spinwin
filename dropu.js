  document.querySelectorAll('.btn-get').forEach(button => {
    button.addEventListener('click', () => {
      const drop = button.closest('.drop');
      if (!drop.classList.contains('locked')) {
        drop.classList.add('locked');
        button.disabled = true;
      }
    });
  });