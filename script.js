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
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const sectionId = entry.target.getAttribute('id');
        const activeLink = document.querySelector(`.nav-item[href="#${sectionId}"]`);
        
        if (activeLink) {
          // Remove active from all
          navItems.forEach(item => item.classList.remove('active'));
          // Add active to current
          activeLink.classList.add('active');
          console.log(`✅ Active: ${sectionId}`);
        }
      }
    });
  }, {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  });

  // Observe all sections
  sections.forEach(section => {
    navObserver.observe(section);
    console.log(`👀 Observing: ${section.id}`);
  });

  // 2. SMOOTH SCROLL ON CLICK
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        targetSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        console.log(`🎯 Scrolling to: ${targetId}`);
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
    console.log('🏠 Initial active: HOME');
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

  // Observe all main sections for entrance animations
  const animSections = document.querySelectorAll('main section');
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

  // Card hover effect: grayscale other cards when hovering one
  (function() {
    const projectCards = document.querySelectorAll('.group[data-type]');
    if (!projectCards.length) return;

    projectCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        // Add grayscale to all other cards
        projectCards.forEach(otherCard => {
          if (otherCard !== card && !otherCard.classList.contains('hidden')) {
            otherCard.classList.add('grayscale');
          }
        });
      });

      card.addEventListener('mouseleave', () => {
        // Remove grayscale from all cards
        projectCards.forEach(otherCard => {
          otherCard.classList.remove('grayscale');
        });
      });
    });
  })();
});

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
      title: 'Black Classical Music',
      artist: 'Yussef Dayes',
      cover: 'assets/images/image-01.jpg',
      src: 'assets/audio/track1.mp3'
    },
    {
      title: 'Humility',
      artist: 'Gorillaz',
      cover: 'assets/images/image-02.jpg',
      src: 'assets/audio/track2.mp3'
    },
    {
      title: 'Little Dark Age',
      artist: 'MGMT',
      cover: 'assets/images/image-03.jpg',
      src: 'assets/audio/track3.mp3'
    },
    {
      title: 'Redbone',
      artist: 'Childish Gambino',
      cover: 'assets/images/image-04.jpg',
      src: 'assets/audio/track4.mp3'
    }
  ];

  let currentTrack = 0;
  let isPlaying = false;
  let isMuted = true; // Default muted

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
    iconMuted.classList.toggle('hidden', !isMuted);
    iconUnmuted.classList.toggle('hidden', isMuted);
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
    
    profileCardWrapper.classList.toggle('open');
  });
  
  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!profileCardWrapper.contains(e.target)) {
      profileCardWrapper.classList.remove('open');
    }
  });
}

// Export functions for global use
window.handleClick = handleClick;
window.handleSubmit = handleSubmit;
window.themeManager = themeManager;
