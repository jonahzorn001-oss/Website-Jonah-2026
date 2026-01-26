// Counter Animation
function animateCounter() {
  const counter = document.getElementById('counter-value');
  if (!counter) return;
  
  const target = 100;
  const duration = 2000; // 2 seconds
  const startTime = performance.now();
  
  function easeOutQuart(x) {
    return 1 - Math.pow(1 - x, 4);
  }
  
  function updateCounter(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutQuart(progress);
    const current = Math.floor(easedProgress * target);
    
    counter.textContent = current + '%';
    
    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      counter.textContent = target + '%';
    }
  }
  
  // Start animation after a short delay
  setTimeout(() => {
    requestAnimationFrame(updateCounter);
  }, 300);
}

// Utility Functions
const utils = {
  // Log message to console
  log: (message) => {
    console.log(`[App]: ${message}`);
  },

  // Smooth scroll to element
  smoothScroll: (targetId) => {
    const target = document.querySelector(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  // Show notification
  showNotification: (message, type = 'success') => {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 1rem 2rem;
      border-radius: 0.5rem;
      background-color: ${type === 'success' ? 'var(--ui-primary-1)' : 'var(--ui-secondary-1)'};
      color: white;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
};

// Event Handlers
function handleClick() {
  utils.log('Button clicked!');
  utils.showNotification('Willkommen! Button wurde geklickt.', 'success');
}

function handleSubmit(event) {
  event.preventDefault();
  utils.log('Form submitted!');
  
  const form = event.target;
  const formData = new FormData(form);
  
  // Simulate form submission
  utils.showNotification('Formular erfolgreich gesendet!', 'success');
  
  // Reset form
  form.reset();
}

// ===== COMPLETE NAVIGATION SYSTEM =====
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Navigation System Loading...');
  
  // Navigation Elements
  const header = document.querySelector('header');
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('section[id]');
  
  console.log('Elements found:', {
    header: !!header,
    navItems: navItems.length,
    sections: sections.length
  });
  
  if (!header || !navItems.length || !sections.length) {
    console.error('❌ Navigation elements not found');
    return;
  }

  // 1. INTERSECTION OBSERVER - Auto Active States
  // track if a click initiated a manual activation (avoid bottom-handler overriding)
  let forceContactActive = false;

  // Simplified nav activation: choose the section whose center is closest to the viewport center
  // This avoids alternating activations from multiple handlers and IntersectionObserver quirks.
  let ticking = false;
  let lastManualActivation = 0; // timestamp to avoid immediate override after a click
  const isDetailPage = !!document.querySelector('.project-images');
  let wasAtPageEnd = false; // track previous frame's page-end state

  function updateActiveFromScroll() {
    // if a user recently clicked a nav link, skip auto-updates briefly
    if (Date.now() - lastManualActivation < 600) {
      ticking = false;
      return;
    }

    const viewportCenter = window.innerHeight / 2;
    let closest = null;
    let minDist = Infinity;

    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      // skip sections not visible at all
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      const sectionCenter = rect.top + rect.height / 2;
      const dist = Math.abs(sectionCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closest = section;
      }
    });

    // if at bottom of page, prefer `contact` explicitly
    const scrollBottom = window.innerHeight + window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    const atPageEnd = scrollBottom >= docHeight - 30;

    // If we *were* at the page end and now moved away, force a revert to the previous
    // section (so CONTACT doesn't 'stick' when the user scrolls up a little).
    if (wasAtPageEnd && !atPageEnd) {
      const sectionsArr = Array.from(sections);
      const contactIndex = sectionsArr.findIndex(s => s.id === 'contact');
      if (contactIndex > 0) {
        closest = sectionsArr[contactIndex - 1];
      }
    } else if (atPageEnd) {
      closest = document.getElementById('contact');
    }

    // If contact was chosen but we're NOT at the page end, prefer the previous visible section
    // (this avoids 'contact' sticking as active while scrolling up away from the footer)
    if (closest && closest.id === 'contact' && !atPageEnd) {
      // find index of contact in sections NodeList
      const sectionsArr = Array.from(sections);
      const contactIndex = sectionsArr.findIndex(s => s.id === 'contact');
      if (contactIndex > 0) {
        // search backwards for the first visible section before contact
        for (let i = contactIndex - 1; i >= 0; i--) {
          const s = sectionsArr[i];
          const r = s.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            closest = s;
            break;
          }
        }
      }
    }

    // remember page-end state for next frame
    wasAtPageEnd = atPageEnd;

    if (closest) {
      const id = closest.getAttribute('id');
      const activeLink = document.querySelector(`.nav-item[href="#${id}"]`);
      if (activeLink) {
        navItems.forEach(i => i.classList.remove('active'));
        activeLink.classList.add('active');
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateActiveFromScroll);
      ticking = true;
    }
  });

  // SMOOTH SCROLL ON CLICK — set active immediately and mark manual activation
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const targetHref = item.getAttribute('href') || '';

      // If this is a cross-page link (e.g. "index.html#home"),
      // let the browser navigate normally instead of intercepting.
      if (!targetHref.startsWith('#')) {
        lastManualActivation = Date.now();
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        return; // allow default navigation
      }

      // same-page anchor: handle smooth scroll
      e.preventDefault();
      lastManualActivation = Date.now();

      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const targetId = item.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
  // 3. NAVIGATION HIDE/SHOW ON SCROLL - DISABLED FOR NOW
  /*
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateNavigation() {
    const currentScrollY = window.scrollY;
    
    console.log(`Scroll: ${currentScrollY}, Last: ${lastScrollY}`);
    
    if (currentScrollY > 150) {
      if (currentScrollY > lastScrollY) {
        // Scrolling down - hide
        header.classList.add('nav-hidden');
        console.log('🔽 Navigation hidden');
      } else {
        // Scrolling up - show
        header.classList.remove('nav-hidden');
        console.log('🔼 Navigation visible');
      }
    } else {
      // Near top - always show
      header.classList.remove('nav-hidden');
    }
    
    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateNavigation);
      ticking = true;
    }
  });
  */

  // 4. SET INITIAL ACTIVE STATE
  const homeLink = document.querySelector('.nav-item[href="#home"]');
  if (homeLink) {
    homeLink.classList.add('active');
  }
  
  console.log('✅ Navigation System Ready!');

  // ===== PROFILE CARD CLICK HANDLER =====
  const profileCardWrapper = document.querySelector('.profile-card-wrapper');
  const userProfileCard = document.querySelector('.user-profile-card');
  if (profileCardWrapper && userProfileCard) {
    userProfileCard.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent click from bubbling
      profileCardWrapper.classList.toggle('open');
      console.log('👤 Profile dropdown toggled');
    });
  }

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const profileCardWrapper = document.querySelector('.profile-card-wrapper');
    if (profileCardWrapper && !profileCardWrapper.contains(e.target)) {
      profileCardWrapper.classList.remove('open');
    }
  });
});

// Project animations
document.addEventListener('DOMContentLoaded', () => {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
      }
    });
  }, observerOptions);

  // Observe all main sections for entrance animations, but skip project images
  const animSections = document.querySelectorAll('main section:not(.project-images)');
  animSections.forEach(section => {
    section.style.opacity = '0';
    animObserver.observe(section);
  });

  // Project filters: show/hide cards by data-type
  (function() {
    const filterBtns = document.querySelectorAll('#project-filters .filter-label');
    const cards = document.querySelectorAll('.group[data-type]');
    if (!filterBtns.length || !cards.length) return;

    function setActive(btn) {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        setActive(btn);
        cards.forEach(card => {
          const types = card.getAttribute('data-type').split(' '); // Split categories
          if (filter === 'all' || types.includes(filter)) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });

    // Set default active filter
    const defaultFilter = document.querySelector('#project-filters .filter-label[data-filter="all"]');
    if (defaultFilter) {
      setActive(defaultFilter);
    }
  })();


});

// NOTE: project images are intentionally left visible by default — no JS-driven fade.

// CSS Animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);

// Theme Switcher (Optional)
const themeManager = {
  toggle: () => {
    const root = document.documentElement;
    const currentTheme = root.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    utils.log(`Theme switched to ${newTheme}`);
  },

  init: () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }
};

// Initialize theme
themeManager.init();

// Store default labels for any email-text spans so we can restore them after copying
document.addEventListener('DOMContentLoaded', () => {
  const elems = document.querySelectorAll('[id="email-text"]');
  elems.forEach(el => {
    if (!el.dataset.default) el.dataset.default = el.textContent;
  });
});

// Image Slider for Widget Photo
document.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById('photo-slider');
  if (!slider) return;
  
  const images = slider.querySelectorAll('.slider-image');
  let currentIndex = 0;
  
  function showNextImage() {
    // Remove active class from current image
    images[currentIndex].classList.remove('active');
    
    // Move to next image (loop back to 0 after last image)
    currentIndex = (currentIndex + 1) % images.length;
    
    // Add active class to next image
    images[currentIndex].classList.add('active');
  }
  
  // Change image every 5 seconds
  setInterval(showNextImage, 5000);
});

// ===== AUDIO PLAYER =====
document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('audio-player');
  if (!audio) return;

  // Track configuration - add your tracks here
  const tracks = [
    {
      title: 'Portrait of Tracy (Live From Malibu)',
      artist: 'Yussef Dayes',
      cover: 'assets/audio/cover-yd-experience.png',
      src: 'assets/audio/Portrait_of_Tracy_Live_.mp3'
    },
    {
      title: 'Pon Pón',
      artist: 'Khruangbin',
      cover: 'assets/audio/cover-pon-pon.png',
      src: 'assets/audio/Pon_Pon.mp3'
    },
    {
      title: 'Rust (feat. Tom Misch)',
      artist: 'Yusssef Dayes',
      cover: 'assets/audio/cover-tom.png',
      src: 'assets/audio/Rust_yd-tm.mp3'
    },
  ];

  let currentTrack = 0;
  let isPlaying = false;
  let isMuted = false; // actual audio muted state (false -> play with sound)
  // visual state for the mute icon (true shows the muted glyph).
  // Start false so the active/unmuted icon is visible by default (audio will play when started).
  let visualMuted = false;

  // DOM Elements
  const playerCover = document.getElementById('player-cover');
  const playerTitle = document.getElementById('player-title');
  const playerArtist = document.getElementById('player-artist');
  const btnPlay = document.getElementById('btn-play');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnMute = document.getElementById('btn-mute');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const iconMuted = document.getElementById('icon-muted');
  const iconUnmuted = document.getElementById('icon-unmuted');

  // Initialize player
  function loadTrack(index) {
    const track = tracks[index];
    playerCover.src = track.cover;
    playerTitle.textContent = track.title;
    playerArtist.textContent = track.artist;
    audio.src = track.src;
    audio.muted = isMuted;
  }

  function updatePlayIcon() {
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);
  }

  function updateMuteIcon() {
    iconMuted.classList.toggle('hidden', !visualMuted);
    iconUnmuted.classList.toggle('hidden', visualMuted);
  }

  // Play/Pause
  btnPlay.addEventListener('click', () => {
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(e => console.log('Playback prevented:', e));
    }
    isPlaying = !isPlaying;
    updatePlayIcon();
  });

  // Previous track
  btnPrev.addEventListener('click', () => {
    currentTrack = (currentTrack - 1 + tracks.length) % tracks.length;
    loadTrack(currentTrack);
    if (isPlaying) {
      audio.play().catch(e => console.log('Playback prevented:', e));
    }
  });

  // Next track
  btnNext.addEventListener('click', () => {
    currentTrack = (currentTrack + 1) % tracks.length;
    loadTrack(currentTrack);
    if (isPlaying) {
      audio.play().catch(e => console.log('Playback prevented:', e));
    }
  });

  // Mute/Unmute
  btnMute.addEventListener('click', () => {
    isMuted = !isMuted;
    audio.muted = isMuted;
    // After a user toggles, visual state should reflect the real mute state
    visualMuted = isMuted;
    updateMuteIcon();
  });

  // Auto-advance to next track when current ends
  audio.addEventListener('ended', () => {
    currentTrack = (currentTrack + 1) % tracks.length;
    loadTrack(currentTrack);
    audio.play().catch(e => console.log('Playback prevented:', e));
  });

  // Initial load
  loadTrack(0);
  // Ensure the icon shows unmuted (active) visually at first
  visualMuted = false;
  updateMuteIcon();
});

// Start counter animation on page load
animateCounter();

// Profile Card Dropdown Toggle
const profileCardWrapper = document.getElementById('profile-card-wrapper');
if (profileCardWrapper) {
  profileCardWrapper.addEventListener('click', (e) => {
    // Prevent link clicks from toggling
    if (e.target.closest('a')) return;
    
    e.stopPropagation();
    profileCardWrapper.classList.toggle('open');
  });
  
  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!profileCardWrapper.contains(e.target)) {
      profileCardWrapper.classList.remove('open');
    }
  });
}

// Copy Email Function with fallback for non-HTTPS environments
function copyEmail(btn) {
  const email = 'moin@jonahzorn.de';
  // If no button element is passed, perform a silent copy (no per-button UI updates).
  if (!btn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(() => fallbackCopyEmail(email, () => {}));
    } else {
      fallbackCopyEmail(email, () => {});
    }
    return;
  }

  // Determine the button context. Prefer the passed element.
  let container = btn;
  // Decide the copied-label per context: dropdown wants English 'Mail coped', footer keeps German 'Email kopiert'
  let copiedLabel = 'Email copied';
  if (container && container.classList && container.classList.contains('dropdown-item')) {
    copiedLabel = 'Email copied';
  }
  // Only apply the green border/ring for the footer button — not for the dropdown
  const applyBorder = !(container && container.classList && container.classList.contains('dropdown-item'));

  const emailText = container.querySelector('#email-text');
  const iconCopy = container.querySelector('#email-icon-copy');
  const iconCheck = container.querySelector('#email-icon-check');

  // Save original border color to restore later
  const originalBorderColor = container.style.borderColor || '';

  const updateUI = () => {
    if (emailText) emailText.textContent = copiedLabel;
    if (iconCopy) iconCopy.classList.add('hidden');
    if (iconCheck) {
      iconCheck.classList.remove('hidden');
      iconCheck.style.color = '#059669'; // green-600
    }

    // visually mark button (green border) — only for footer
    if (applyBorder) {
      container.style.borderColor = '#10b981';
      container.classList.add('ring', 'ring-green-200');
    }

    // Reset after 2 seconds
    setTimeout(() => {
      if (emailText) emailText.textContent = emailText.dataset?.default || 'Email';
      if (iconCheck) {
        iconCheck.classList.add('hidden');
        iconCheck.style.color = '';
      }
      if (iconCopy) iconCopy.classList.remove('hidden');
      if (applyBorder) {
        container.style.borderColor = originalBorderColor;
        container.classList.remove('ring', 'ring-green-200');
      }
    }, 2000);
  };

  // Try modern Clipboard API first (works on HTTPS and localhost)
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email)
      .then(() => updateUI())
      .catch(err => {
        console.warn('Clipboard API failed, using fallback:', err);
        fallbackCopyEmail(email, updateUI);
      });
  } else {
    // Fallback for HTTP or older browsers
    fallbackCopyEmail(email, updateUI);
  }
}

// Fallback copy method that works without HTTPS
function fallbackCopyEmail(text, callback) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.top = '0';
  textArea.style.left = '0';
  textArea.style.width = '2em';
  textArea.style.height = '2em';
  textArea.style.padding = '0';
  textArea.style.border = 'none';
  textArea.style.outline = 'none';
  textArea.style.boxShadow = 'none';
  textArea.style.background = 'transparent';
  textArea.style.opacity = '0';
  
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    const successful = document.execCommand('copy');
    if (successful) {
      callback();
    } else {
      console.error('Fallback copy failed');
    }
  } catch (err) {
    console.error('Fallback copy error:', err);
  }
  
  document.body.removeChild(textArea);
}

// ===== DRAG AND DROP FOR PROJECT CARDS =====
(function() {
  const container = document.getElementById('project-cards-container');
  if (!container) return;

  let draggedElement = null;

  container.addEventListener('dragstart', (e) => {
    if (e.target.classList.contains('project-card')) {
      draggedElement = e.target;
      e.target.style.opacity = '0.4';
    }
  });

  container.addEventListener('dragend', (e) => {
    if (e.target.classList.contains('project-card')) {
      e.target.style.opacity = '1';
    }
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    const afterElement = getDragAfterElement(container, e.clientY);
    if (afterElement == null) {
      container.appendChild(draggedElement);
    } else {
      container.insertBefore(draggedElement, afterElement);
    }
  });

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.project-card:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }
})();

// Export functions for global use
window.handleClick = handleClick;
window.handleSubmit = handleSubmit;
window.themeManager = themeManager;
window.copyEmail = copyEmail;
