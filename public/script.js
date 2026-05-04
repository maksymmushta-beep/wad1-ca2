'use strict';

function welcomeMessage() {
  alert('Welcome to CineMaksym! 🎬');
}

// Auto-close alerts after 4 seconds
document.querySelectorAll('.cv-alert').forEach(el => {
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '0.5s'; }, 4000);
});
