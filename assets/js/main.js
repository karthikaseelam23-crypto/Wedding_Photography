const root = document.documentElement;
const body = document.body;
const loader = document.querySelector('.site-loader');
const savedTheme = localStorage.getItem('theme');
const savedDir = localStorage.getItem('direction');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const pageId = body.dataset.page || '';
const siteNav = document.getElementById('site-nav');
const headerActions = document.querySelector('.header-actions');
const shouldRenderNavUtilities = Boolean(
  siteNav &&
  headerActions &&
  pageId !== 'login' &&
  pageId !== 'not-found'
);

if (shouldRenderNavUtilities) {
  const navUtilityRow = document.createElement('div');
  navUtilityRow.className = 'nav-utility-row';
  ['.theme-toggle', '.dir-toggle'].forEach((selector) => {
    const sourceButton = headerActions.querySelector(selector);
    if (!sourceButton) return;
    navUtilityRow.appendChild(sourceButton.cloneNode(true));
  });
  if (navUtilityRow.childElementCount) {
    siteNav.prepend(navUtilityRow);
  }
}

const updateDirectionToggleBadges = () => {
  const isRtl = root.getAttribute('dir') === 'rtl';
  document.querySelectorAll('.dir-toggle').forEach((button) => {
    button.classList.add('dir-toggle-badge');
    button.setAttribute('aria-label', isRtl ? 'Switch to LTR' : 'Switch to RTL');
    button.innerHTML = `
      <span class="dir-toggle-switch" aria-hidden="true">
        <span class="dir-toggle-choice ${!isRtl ? 'is-active' : ''}">LTR</span>
        <span class="dir-toggle-divider">/</span>
        <span class="dir-toggle-choice ${isRtl ? 'is-active' : ''}">RTL</span>
      </span>
    `;
  });
};

const applyTheme = (theme) => {
  const isDark = theme === 'dark';
  body.classList.toggle('theme-dark', isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
};

const applyDirection = (direction) => {
  const isRtl = direction === 'rtl';
  root.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  body.classList.toggle('rtl-enabled', isRtl);
  localStorage.setItem('direction', isRtl ? 'rtl' : 'ltr');
  updateDirectionToggleBadges();
};

applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
applyDirection(savedDir || 'ltr');

document.querySelectorAll('.theme-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    applyTheme(body.classList.contains('theme-dark') ? 'light' : 'dark');
  });
});

document.querySelectorAll('.dir-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    applyDirection(root.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl');
  });
});

const menuToggles = Array.from(document.querySelectorAll('.menu-toggle'));
const mobileMenuQuery = window.matchMedia('(max-width: 1100px)');
const navItemsWithSubmenu = siteNav
  ? Array.from(siteNav.querySelectorAll('.nav-item.has-submenu'))
  : [];

const setSubmenuState = (item, isOpen) => {
  item.classList.toggle('is-open', isOpen);
  item.querySelector('.nav-trigger')?.setAttribute('aria-expanded', String(isOpen));
};

const closeMobileSubmenus = (exceptItem = null) => {
  navItemsWithSubmenu.forEach((item) => {
    if (item === exceptItem) return;
    setSubmenuState(item, false);
  });
};

navItemsWithSubmenu.forEach((item) => {
  const trigger = item.querySelector('.nav-trigger');
  if (!trigger) return;
  trigger.setAttribute('aria-haspopup', 'true');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', (event) => {
    if (!mobileMenuQuery.matches) return;
    event.preventDefault();
    const shouldOpen = !item.classList.contains('is-open');
    closeMobileSubmenus(shouldOpen ? item : null);
    setSubmenuState(item, shouldOpen);
  });
});

const setMenuState = (isOpen) => {
  menuToggles.forEach((toggle) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
  siteNav?.classList.toggle('open', isOpen);
  if (isOpen && siteNav) {
    siteNav.scrollTop = 0;
  } else {
    closeMobileSubmenus();
  }
};

setMenuState(false);

menuToggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    setMenuState(!expanded);
  });
});

siteNav?.querySelectorAll('a').forEach((link) => {
  const isSubmenuTrigger =
    link.classList.contains('nav-trigger') && Boolean(link.closest('.nav-item.has-submenu'));
  if (isSubmenuTrigger) return;
  link.addEventListener('click', () => {
    if (mobileMenuQuery.matches) {
      setMenuState(false);
    }
  });
});

document.addEventListener('click', (event) => {
  if (!siteNav || !mobileMenuQuery.matches) return;
  if (!(event.target instanceof Element)) return;
  const clickedToggle = menuToggles.some((toggle) => toggle.contains(event.target));
  if (clickedToggle || siteNav.contains(event.target)) return;
  setMenuState(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenuState(false);
  }
});

const handleMobileMenuBreakpointChange = (event) => {
  if (!event.matches) {
    setMenuState(false);
  }
};

if (typeof mobileMenuQuery.addEventListener === 'function') {
  mobileMenuQuery.addEventListener('change', handleMobileMenuBreakpointChange);
} else if (typeof mobileMenuQuery.addListener === 'function') {
  mobileMenuQuery.addListener(handleMobileMenuBreakpointChange);
}

const reveals = Array.from(document.querySelectorAll('.reveal'));
const revealVariants = ['reveal-up', 'reveal-left', 'reveal-right', 'reveal-zoom'];
const revealGroupSelector = '[data-reveal-group], .section, .feature-stack, .stats-grid, .timeline, .faq-grid, .video-grid, .card-grid, .pricing-grid, .contact-layout, .footer-grid, .hero, .page-hero, .blog-layout, .about-grid, .auth-layout';
const revealGroupCounts = new Map();
const hasRevealVariant = (element) => revealVariants.some((variant) => element.classList.contains(variant));

reveals.forEach((item, index) => {
  const explicitVariant = item.dataset.reveal;
  if (explicitVariant) {
    item.classList.add(`reveal-${explicitVariant}`);
  } else if (!hasRevealVariant(item)) {
    item.classList.add(revealVariants[index % revealVariants.length]);
  }

  const explicitDelay = Number(item.dataset.revealDelay);
  if (Number.isFinite(explicitDelay)) {
    item.style.setProperty('--reveal-delay', `${explicitDelay}ms`);
    return;
  }
  const group = item.closest(revealGroupSelector) || item.parentElement;
  const count = revealGroupCounts.get(group) || 0;
  item.style.setProperty('--reveal-delay', `${Math.min(count * 90, 360)}ms`);
  revealGroupCounts.set(group, count + 1);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
reveals.forEach((item) => revealObserver.observe(item));

document.querySelectorAll('[data-faq]').forEach((item) => {
  const button = item.querySelector('.faq-toggle');
  if (!button) return;
  button.addEventListener('click', () => {
    const shouldAutoCloseOthers = body.dataset.page === 'faq';
    if (shouldAutoCloseOthers) {
      document.querySelectorAll('[data-faq].is-open').forEach((openItem) => {
        if (openItem === item) return;
        openItem.classList.remove('is-open');
        openItem.querySelector('.faq-toggle')?.setAttribute('aria-expanded', 'false');
      });
    }
    const isOpen = item.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
});

document.querySelectorAll('[data-slider]').forEach((slider) => {
  const slides = Array.from(slider.querySelectorAll('.testimonial'));
  if (!slides.length) return;
  let index = 0;
  setInterval(() => {
    slides[index].classList.remove('active');
    index = (index + 1) % slides.length;
    slides[index].classList.add('active');
  }, 4000);
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const counterTargets = document.querySelectorAll('[data-count]');
if (counterTargets.length) {
  const formatCount = (value, element) => {
    const suffix = element.dataset.suffix || '';
    const prefix = element.dataset.prefix || '';
    return `${prefix}${value}${suffix}`;
  };
  const animateCount = (element) => {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    if (prefersReducedMotion) {
      element.textContent = formatCount(target, element);
      return;
    }
    const duration = Number(element.dataset.duration) || 1600;
    const startValue = Number(element.dataset.start) || 0;
    let startTime = null;
    const step = (time) => {
      if (startTime === null) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const value = Math.round(startValue + (target - startValue) * progress);
      element.textContent = formatCount(value, element);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      if (element.dataset.counted === 'true') return;
      element.dataset.counted = 'true';
      animateCount(element);
      counterObserver.unobserve(element);
    });
  }, { threshold: 0.4 });

  counterTargets.forEach((element) => {
    if (prefersReducedMotion) {
      const target = Number(element.dataset.count);
      if (Number.isFinite(target)) {
        element.textContent = formatCount(target, element);
      }
      return;
    }
    counterObserver.observe(element);
  });
}
document.querySelectorAll('[data-auto-carousel]').forEach((carousel) => {
  const cards = Array.from(carousel.querySelectorAll('.story-card'));
  if (cards.length < 2) return;
  const shell = carousel.closest('[data-story-carousel]');
  const prevButton = shell?.querySelector('.story-carousel-arrow.is-prev');
  const nextButton = shell?.querySelector('.story-carousel-arrow.is-next');
  const pagination = shell?.querySelector('.story-carousel-pagination');
  const dots = [];

  const clones = cards.map((card) => {
    const clone = card.cloneNode(true);
    clone.classList.remove('reveal');
    clone.classList.add('visible');
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.add('is-clone');
    return clone;
  });
  const fragment = document.createDocumentFragment();
  clones.forEach((clone) => fragment.appendChild(clone));
  carousel.appendChild(fragment);

  let isAdjusting = false;
  let isPaused = false;
  let activeIndex = 0;
  const getLoopWidth = () => carousel.scrollWidth / 2;
  const getCardStep = () => {
    if (cards.length > 1) {
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      if (step > 0) return step;
    }
    return cards[0].getBoundingClientRect().width;
  };
  const updateActiveDot = () => {
    if (!dots.length) return;
    const step = getCardStep();
    if (!step) return;
    const loopWidth = getLoopWidth();
    const normalizedLeft = loopWidth ? carousel.scrollLeft % loopWidth : carousel.scrollLeft;
    const nextIndex = Math.round(normalizedLeft / step) % cards.length;
    if (nextIndex === activeIndex) return;
    dots[activeIndex]?.classList.remove('is-active');
    activeIndex = nextIndex;
    dots[activeIndex]?.classList.add('is-active');
  };
  const scrollToIndex = (index) => {
    const safeIndex = ((index % cards.length) + cards.length) % cards.length;
    const target = cards[safeIndex];
    if (!target) return;
    carousel.scrollTo({
      left: target.offsetLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  };
  const normalizeScroll = () => {
    const loopWidth = getLoopWidth();
    if (!loopWidth) return;
    if (carousel.scrollLeft >= loopWidth) {
      isAdjusting = true;
      carousel.scrollLeft -= loopWidth;
      isAdjusting = false;
    } else if (carousel.scrollLeft < 0) {
      isAdjusting = true;
      carousel.scrollLeft += loopWidth;
      isAdjusting = false;
    }
    updateActiveDot();
  };

  if (pagination) {
    cards.forEach((card, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'story-carousel-dot';
      dot.setAttribute('aria-label', `Go to wedding story ${index + 1}`);
      if (index === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => {
        isPaused = true;
        scrollToIndex(index);
      });
      pagination.appendChild(dot);
      dots.push(dot);
    });
  }

  prevButton?.addEventListener('click', () => {
    isPaused = true;
    scrollToIndex(activeIndex - 1);
  });

  nextButton?.addEventListener('click', () => {
    isPaused = true;
    scrollToIndex(activeIndex + 1);
  });

  carousel.addEventListener('mouseenter', () => {
    isPaused = true;
  });

  carousel.addEventListener('mouseleave', () => {
    isPaused = false;
  });

  carousel.addEventListener('scroll', () => {
    if (isAdjusting) return;
    normalizeScroll();
  });

  carousel.addEventListener('wheel', (event) => {
    if (carousel.scrollWidth <= carousel.clientWidth) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    carousel.scrollLeft += event.deltaY;
    normalizeScroll();
  }, { passive: false });

  if (prefersReducedMotion) return;
  let lastTime = null;
  const duration = Number(carousel.dataset.duration) || 30000;
  const tick = (time) => {
    if (lastTime === null) lastTime = time;
    const delta = time - lastTime;
    const loopWidth = getLoopWidth();
    if (loopWidth && !isPaused) {
      const speedPerMs = loopWidth / duration;
      carousel.scrollLeft += speedPerMs * delta;
      normalizeScroll();
    }
    lastTime = time;
    requestAnimationFrame(tick);
  };
  updateActiveDot();
  requestAnimationFrame(tick);
});

document.querySelectorAll('[data-filter-group]').forEach((group) => {
  const buttons = group.querySelectorAll('.filter-btn');
  const section = group.closest('.section');
  const grid = section?.querySelector('[data-gallery-grid]');
  const cards = grid ? Array.from(grid.querySelectorAll('.masonry-item')) : Array.from(document.querySelectorAll('.masonry-item'));
  const moreButton = section?.querySelector('[data-gallery-more]');
  const moreWrapper = moreButton?.closest('.section-more') || moreButton;
  const limit = Number(grid?.dataset.galleryLimit) || 8;
  let showAll = false;
  let activeFilter = 'all';

  const applyFilter = (filter) => {
    activeFilter = filter;
    let visibleCount = 0;
    let totalMatches = 0;
    cards.forEach((card) => {
      const categories = (card.dataset.category || '').split(/\s+/).filter(Boolean);
      const matches = filter === 'all' || categories.includes(filter);
      card.classList.toggle('hidden-item', !matches);
      if (!matches) {
        card.classList.add('hidden-more');
        return;
      }
      totalMatches += 1;
      if (!showAll && visibleCount >= limit) {
        card.classList.add('hidden-more');
      } else {
        card.classList.remove('hidden-more');
        visibleCount += 1;
      }
    });
    if (moreWrapper) {
      if (showAll || totalMatches <= limit) {
        moreWrapper.classList.add('hidden-item');
      } else {
        moreWrapper.classList.remove('hidden-item');
      }
    }
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      buttons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      showAll = false;
      applyFilter(button.dataset.filter);
    });
  });

  if (moreButton) {
    moreButton.addEventListener('click', () => {
      showAll = true;
      applyFilter(activeFilter);
    });
  }

  applyFilter(activeFilter);
});

document.querySelectorAll('[data-show-more]').forEach((section) => {
  const items = Array.from(section.querySelectorAll('[data-show-more-item]'));
  const button = section.querySelector('[data-show-more-btn]');
  if (!items.length || !button) return;

  const limit = Number(section.dataset.showMoreLimit) || 3;
  const buttonWrapper = section.querySelector('[data-show-more-wrapper]') || button;

  const applyVisibility = (expanded) => {
    items.forEach((item, index) => {
      if (expanded || index < limit) {
        item.classList.remove('hidden-more');
      } else {
        item.classList.add('hidden-more');
      }
    });

    if (expanded || items.length <= limit) {
      buttonWrapper.classList.add('hidden-item');
    } else {
      buttonWrapper.classList.remove('hidden-item');
    }
  };

  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    applyVisibility(true);
    button.setAttribute('aria-expanded', 'true');
  });

  applyVisibility(false);
});

document.querySelectorAll('[data-password-toggle]').forEach((button) => {
  const field = button.closest('.password-field');
  const input = field?.querySelector('input');
  const icon = button.querySelector('i');
  if (!input || !icon) return;

  const syncPasswordField = (revealed) => {
    input.type = revealed ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(revealed));
    button.setAttribute('aria-label', revealed ? 'Hide password' : 'Show password');
    icon.classList.toggle('fa-eye', !revealed);
    icon.classList.toggle('fa-eye-slash', revealed);
  };

  button.addEventListener('click', () => {
    syncPasswordField(input.type === 'password');
  });

  syncPasswordField(false);
});

document.querySelectorAll('[data-auth-toggle]').forEach((toggle) => {
  const section = toggle.closest('.section');
  const buttons = Array.from(toggle.querySelectorAll('[data-auth-tab]'));
  const panels = section ? Array.from(section.querySelectorAll('[data-auth-panel]')) : [];
  const defaultTab = toggle.dataset.authDefault || 'login';

  const setActive = (tab) => {
    buttons.forEach((button) => {
      const isActive = button.dataset.authTab === tab;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
    });
    panels.forEach((panel) => {
      const isActive = panel.dataset.authPanel === tab;
      panel.classList.toggle('active', isActive);
      panel.setAttribute('aria-hidden', String(!isActive));
      if (!isActive) {
        const success = panel.querySelector('.form-success');
        if (success) success.textContent = '';
      }
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      setActive(button.dataset.authTab);
    });
  });

  setActive(defaultTab);
});

const lightbox = document.getElementById('lightbox');
if (lightbox) {
  const lightboxImage = lightbox.querySelector('img');
  document.querySelectorAll('.masonry-item img').forEach((image) => {
    image.addEventListener('click', () => {
      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox || event.target.closest('.lightbox-close')) {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
    }
  });
}

const validationMessages = {
  valueMissing: 'This field is required.',
  typeMismatch: 'Please enter a valid value.',
  tooShort: 'Please enter a little more detail.',
  patternMismatch: 'Please match the requested format.',
  customError: 'Please check this field.'
};

document.querySelectorAll('form[data-validate]').forEach((form) => {
  const inputs = form.querySelectorAll('input, textarea');
  const getErrorElement = (input) =>
    input.closest('label')?.querySelector('.error-text') ||
    input.closest('.auth-consent')?.querySelector('.error-text') ||
    input.parentElement.querySelector('.error-text');

  const getValidationMessage = (input) => {
    input.setCustomValidity('');
    const matchSelector = input.dataset.match;
    if (matchSelector) {
      const source = form.querySelector(matchSelector);
      if (input.value && source && input.value !== source.value) {
        input.setCustomValidity(input.dataset.matchMessage || 'Please match the requested format.');
      }
    }

    const validity = input.validity;
    if (validity.customError) {
      return input.validationMessage;
    }
    const messageKey = Object.keys(validationMessages).find((key) => validity[key]);
    return messageKey ? validationMessages[messageKey] : '';
  };

  const showError = (input) => {
    const error = getErrorElement(input);
    if (!error) return;
    error.textContent = getValidationMessage(input);
  };

  inputs.forEach((input) => {
    input.addEventListener('input', () => {
      showError(input);
      if (input.id) {
        form.querySelectorAll(`[data-match="#${input.id}"]`).forEach((matchInput) => {
          showError(matchInput);
        });
      }
      const success = form.querySelector('.form-success');
      if (success) success.textContent = '';
    });
    input.addEventListener('blur', () => showError(input));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let valid = true;
    inputs.forEach((input) => {
      showError(input);
      if (!input.checkValidity()) valid = false;
    });
    const success = form.querySelector('.form-success');
    if (valid && success) {
      success.textContent = form.dataset.successMessage || 'Your message has been captured. We will reply within 24 hours.';
      form.reset();
      form.querySelectorAll('.password-field input').forEach((passwordInput) => {
        passwordInput.type = 'password';
      });
      form.querySelectorAll('[data-password-toggle]').forEach((button) => {
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-label', 'Show password');
        const icon = button.querySelector('i');
        if (icon) {
          icon.classList.add('fa-eye');
          icon.classList.remove('fa-eye-slash');
        }
      });
      inputs.forEach((input) => {
        input.setCustomValidity('');
        const error = getErrorElement(input);
        if (error) error.textContent = '';
      });
    } else if (success) {
      success.textContent = '';
    }
  });
});

window.addEventListener('load', () => {
  if (loader) {
    setTimeout(() => loader.classList.add('loaded'), 550);
  }
});
