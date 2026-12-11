const apiBaseUrl = window.location.port === '5500' ? 'http://localhost:3010' : '';

// Optimized Animation and Counter System
class ChangeMakersAnimations {
  constructor() {
    this.counters = document.querySelectorAll('.counter');
    this.animatedElements = document.querySelectorAll('[data-animation]');
    this.observers = new Map();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion.addEventListener('change', () => this.handleReducedMotionChange());
    this.init();
  }

  handleReducedMotionChange() {
    if (!this.reducedMotion.matches) return;

    this.counters.forEach(counter => {
      counter.textContent = counter.dataset.target || counter.textContent;
    });
    this.animatedElements.forEach(element => {
      element.classList.remove('animate__animated');
      element.classList.add('animation-completed');
      element.style.opacity = '1';
      element.style.transform = 'none';
    });
  }

  // Counter animation with RAF for better performance
  updateCounter(counter, target, duration = 2000) {
    const start = performance.now();
    const startValue = 0;

    const animate = (currentTime) => {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(startValue + (target - startValue) * easeOutCubic);

      counter.textContent = currentValue;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        counter.textContent = target;
      }
    };

    requestAnimationFrame(animate);
  }

  // Unified intersection observer for all animations
  createObserver(type, options = {}) {
    if (this.observers.has(type)) return this.observers.get(type);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.handleIntersection(entry.target, type);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3, ...options });

    this.observers.set(type, observer);
    return observer;
  }

  handleIntersection(element, type) {
    switch (type) {
      case 'counter':
        const target = +element.getAttribute('data-target');
        element.textContent = '0';
        this.updateCounter(element, target);
        break;

      case 'animation':
        this.triggerAnimation(element);
        break;
    }
  }

  triggerAnimation(element) {
    if (this.reducedMotion.matches) {
      element.classList.remove('animate__animated');
      element.classList.add('animation-completed');
      element.style.opacity = '1';
      element.style.transform = 'none';
      return;
    }

    const animationType = element.dataset.animation || 'fadeIn';
    const delay = element.dataset.delay || '';
    const classes = ['animate__animated', `animate__${animationType}`];

    if (delay) classes.push(delay);
    element.classList.add(...classes);

    // Handle animation end
    element.addEventListener('animationend', () => {
      const isTestimonial = element.closest('#testimonials');

      element.classList.remove(`animate__${animationType}`);
      if (delay) element.classList.remove(delay);

      if (isTestimonial) {
        // Keep testimonials visible with inline styles
        Object.assign(element.style, {
          opacity: '1',
          transform: 'translateY(0)'
        });
      } else {
        // Use CSS class for other sections
        element.classList.remove('animate__animated');
        element.classList.add('animation-completed');
      }
    }, { once: true });
  }

  init() {
    if (this.reducedMotion.matches) {
      this.counters.forEach(counter => {
        counter.textContent = counter.dataset.target || counter.textContent;
      });
      this.animatedElements.forEach(element => {
        element.style.opacity = '1';
        element.style.transform = 'none';
        element.classList.add('animation-completed');
      });
      return;
    }

    // Initialize counter observer
    if (this.counters.length) {
      const counterObserver = this.createObserver('counter', { threshold: 0.5 });
      this.counters.forEach(counter => counterObserver.observe(counter));
    }

    // Initialize animation observer
    if (this.animatedElements.length) {
      const animationObserver = this.createObserver('animation');
      this.animatedElements.forEach(element => animationObserver.observe(element));
    }

    // Legacy support for mission/vision elements
    const legacyElements = [
      'mission-title', 'mission-description',
      'mission-content', 'vision-content'
    ].map(id => document.getElementById(id)).filter(Boolean);

    if (legacyElements.length) {
      const animationObserver = this.createObserver('animation');
      legacyElements.forEach(element => animationObserver.observe(element));
    }
  }
}

// Utility Functions
const Utils = {
  // Throttle function for scroll events
  throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Initialize Bootstrap components
  initBootstrap() {
    if (typeof bootstrap === 'undefined') return;

    // Initialize tooltips
    const tooltipElements = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipElements.forEach(el => new bootstrap.Tooltip(el));
  },

  // Smooth scrolling for anchor links
  initSmoothScrolling() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      e.preventDefault();
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
        if (link.classList.contains('skip-link') && targetElement.hasAttribute('tabindex')) {
          targetElement.focus({ preventScroll: true });
        }
      }
    });
  },

  // Navbar scroll effect
  initNavbarScrollEffect() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const handleScroll = this.throttle(() => {
      navbar.classList.toggle('navbar-scrolled', window.scrollY > 50);
      navbar.classList.toggle('shadow-sm', window.scrollY > 50);
    }, 100);

    window.addEventListener('scroll', handleScroll);
  }
};

// Optimized Donation Modal System
class DonationModal {
  constructor() {
    this.state = {
      amount: 25,
      frequency: 'one-time',
      paymentMethod: null,
      mpesaConfigured: null
    };

    this.elements = {};
    this.impactDescriptions = {
      25: 'Provides school supplies for 1 child',
      50: 'Feeds a family for 1 week',
      100: 'Healthcare for 5 people',
      250: 'Clean water access for 1 month',
      500: 'Education for 2 children for 1 year',
      1000: 'Complete healthcare package for a community'
    };

    this.init();
  }

  init() {
    // Cache DOM elements
    this.cacheElements();

    // Only proceed if modal exists
    if (!this.elements.modal) return;

    // Bind events
    this.bindEvents();

    // Initial update
    this.updateSummary();
    this.checkMpesaAvailability();
  }

  async checkMpesaAvailability() {
    const availability = document.getElementById('mpesa-availability');
    try {
      const response = await fetch(`${apiBaseUrl}/api/config`);
      if (!response.ok) throw new Error('Availability check failed');
      const config = await response.json();
      this.state.mpesaConfigured = config.mpesaConfigured === true;
    } catch {
      this.state.mpesaConfigured = false;
    }

    if (availability) {
      availability.textContent = this.state.mpesaConfigured
        ? 'M-Pesa can be tested with a configured Safaricom account.'
        : 'M-Pesa is unavailable until server credentials are configured.';
    }
    this.updateDonateButton();
  }

  cacheElements() {
    const selectors = {
      modal: '#staticBackdrop',
      presetBtns: '.preset-amount-btn',
      customInput: '#custom-donation-input',
      paymentBtns: '.payment-method-btn',
      frequencyInputs: 'input[name="frequency"]',
      summaryAmount: '#summary-amount',
      summaryFrequency: '#summary-frequency',
      summaryImpact: '#summary-impact',
      donateBtn: '.donate-now-btn',
      phoneInput: '#donor-phone',
      legacyBtns: '.donate-amount-btn'
    };

    Object.entries(selectors).forEach(([key, selector]) => {
      if (key.includes('Btns') || key.includes('Inputs')) {
        this.elements[key] = document.querySelectorAll(selector);
      } else {
        this.elements[key] = document.querySelector(selector);
      }
    });
  }

  bindEvents() {
    // Preset amount buttons
    this.elements.presetBtns?.forEach(btn => {
      btn.addEventListener('click', () => this.handlePresetAmount(btn));
    });

    // Custom amount input
    this.elements.customInput?.addEventListener('input', (e) => {
      this.handleCustomAmount(e.target.value);
    });

    // Payment method buttons
    this.elements.paymentBtns?.forEach(btn => {
      btn.addEventListener('click', () => this.handlePaymentMethod(btn));
    });

    // Frequency inputs
    this.elements.frequencyInputs?.forEach(input => {
      input.addEventListener('change', () => this.handleFrequency(input.value));
    });

    // Donate button
    this.elements.donateBtn?.addEventListener('click', () => this.handleDonate());

    // M-Pesa phone number
    this.elements.phoneInput?.addEventListener('input', () => this.updateDonateButton());

    // Legacy buttons (backward compatibility)
    this.elements.legacyBtns?.forEach(btn => {
      btn.addEventListener('click', () => this.handleLegacyAmount(btn));
    });
  }

  handlePresetAmount(btn) {
    this.setActivePreset(btn);
    this.elements.customInput.value = '';
    this.state.amount = parseInt(btn.dataset.amount);
    this.updateSummary();
  }

  handleCustomAmount(value) {
    this.clearActivePresets();
    const amount = parseInt(value) || 0;
    if (amount > 0) {
      this.state.amount = amount;
      this.updateSummary();
    }
  }

  handlePaymentMethod(btn) {
    this.setActivePayment(btn);
    this.state.paymentMethod = btn.dataset.method;
    this.updateDonateButton();
  }

  handleFrequency(frequency) {
    this.state.frequency = frequency;
    this.updateSummary();
  }

  handleLegacyAmount(btn) {
    const amount = parseInt(btn.dataset.amount);
    this.state.amount = amount;
    this.clearActivePresets();
    this.elements.customInput.value = amount;
    this.updateSummary();
  }

  setActivePreset(activeBtn) {
    this.elements.presetBtns.forEach(btn => btn.classList.remove('active'));
    activeBtn.classList.add('active');
  }

  clearActivePresets() {
    this.elements.presetBtns.forEach(btn => btn.classList.remove('active'));
  }

  setActivePayment(activeBtn) {
    this.elements.paymentBtns.forEach(btn => {
      btn.classList.remove('selected');
      btn.querySelector('.payment-check i')?.classList.add('d-none');
    });

    activeBtn.classList.add('selected');
    activeBtn.querySelector('.payment-check i')?.classList.remove('d-none');
  }

  updateSummary() {
    if (!this.elements.summaryAmount) return;

    this.elements.summaryAmount.textContent = this.state.amount;
    this.elements.summaryFrequency.textContent = this.getFrequencyText();
    this.elements.summaryImpact.textContent = this.getImpactText();
    this.updateDonateButton();
  }

  getFrequencyText() {
    const frequencies = {
      'one-time': 'One-time',
      'monthly': 'Monthly',
      'yearly': 'Yearly'
    };
    return frequencies[this.state.frequency] || 'One-time';
  }

  getImpactText() {
    let impact = 'Makes a meaningful difference';
    const amounts = Object.keys(this.impactDescriptions).map(Number).sort((a, b) => a - b);

    for (let i = amounts.length - 1; i >= 0; i--) {
      if (this.state.amount >= amounts[i]) {
        impact = this.impactDescriptions[amounts[i]];
        break;
      }
    }

    if (this.state.frequency !== 'one-time') {
      impact += ` every ${this.state.frequency === 'monthly' ? 'month' : 'year'}`;
    }

    return impact;
  }

  updateDonateButton() {
    if (!this.elements.donateBtn) return;

    const isMpesa = this.state.paymentMethod === 'mpesa';
    const isValid = this.isValidDonation();
    this.elements.donateBtn.disabled = !isValid;

    let label = isMpesa ? 'Enter Valid M-Pesa Number' : 'Select M-Pesa';
    if (isMpesa && this.state.mpesaConfigured === false) {
      label = 'M-Pesa Unavailable';
    }

    const content = isValid
      ? `<i class="bi bi-heart-fill me-2"></i><span>Donate $${this.state.amount}</span><i class="bi bi-arrow-right ms-2"></i>`
      : `<i class="bi bi-heart-fill me-2"></i><span>${label}</span>`;

    this.elements.donateBtn.innerHTML = content;
  }

  async handleDonate() {
    if (!this.isValidDonation()) return;

    this.setProcessingState();

    try {
      const response = await fetch(`${apiBaseUrl}/api/mpesa/stkpush`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: this.state.amount,
          phoneNumber: this.elements.phoneInput.value,
          donorName: document.getElementById('donor-name')?.value || '',
          donorEmail: document.getElementById('donor-email')?.value || '',
          frequency: this.state.frequency
        })
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'M-Pesa payment could not be started.');

      this.showSuccess(result.message || 'Check your phone and enter your M-Pesa PIN to complete the donation.');
    } catch (error) {
      this.showError(error.message);
    }
  }

  isValidDonation() {
    return this.state.amount > 0 && this.state.mpesaConfigured === true &&
      this.state.paymentMethod === 'mpesa' &&
      /^254\d{9}$/.test(this.normalizePhoneNumber(this.elements.phoneInput?.value));
  }

  normalizePhoneNumber(phoneNumber = '') {
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.startsWith('0')) return `254${digits.slice(1)}`;
    if (digits.startsWith('7') || digits.startsWith('1')) return `254${digits}`;
    return digits;
  }

  setProcessingState() {
    this.elements.donateBtn.disabled = true;
    this.elements.donateBtn.innerHTML = `
      <span class="spinner-border spinner-border-sm me-2" role="status"></span>
      Processing...
    `;
  }

  showSuccess(message) {
    // Hide modal
    const modal = bootstrap.Modal.getInstance(this.elements.modal);
    modal?.hide();

    // Show success notification
    this.showNotification('success', message);

    // Reset modal
    this.reset();
  }

  showError(error) {
    const messages = {
      'Wrong credentials': 'M-Pesa is temporarily unavailable. Please try again later.',
      'M-Pesa is not configured on the server.': 'M-Pesa is not available right now. Please try again later.',
      'Enter a valid Safaricom phone number.': 'Please enter a valid Safaricom number, such as 0712345678.',
      'Donation amount must be a whole number between 1 and 10,000.': 'Please enter a donation between 1 and 10,000.'
    };
    const message = messages[error] || 'We could not start your M-Pesa donation. Please check your details and try again.';
    this.showNotification('error', message);
    this.updateDonateButton(); // Reset button state
  }

  showNotification(type, message) {
    const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
    const icon = type === 'success' ? 'check-circle-fill' : 'exclamation-triangle-fill';
    const title = type === 'success' ? 'Donation started' : 'Donation not started';

    const notification = document.createElement('div');
    notification.className = `notification-toast alert ${alertClass} alert-dismissible fade show shadow-sm`;
    notification.setAttribute('role', type === 'success' ? 'status' : 'alert');
    notification.setAttribute('aria-live', type === 'success' ? 'polite' : 'assertive');
    notification.setAttribute('aria-atomic', 'true');
    notification.innerHTML = `
      <div class="d-flex align-items-center">
        <i class="bi bi-${icon} me-2 fs-4"></i>
        <div>
          <div class="fw-bold">${title}</div>
          <div class="notification-message"></div>
        </div>
      </div>
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    notification.querySelector('.notification-message').textContent = message;

    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 5000);
  }

  reset() {
    this.state = {
      amount: 25,
      frequency: 'one-time',
      paymentMethod: null,
      mpesaConfigured: this.state.mpesaConfigured
    };

    // Reset UI elements
    this.elements.presetBtns?.[0]?.classList.add('active');
    this.elements.customInput && (this.elements.customInput.value = '');

    this.elements.paymentBtns?.forEach(btn => {
      btn.classList.remove('selected');
      btn.querySelector('.payment-check i')?.classList.add('d-none');
    });

    document.getElementById('one-time')?.click();

    // Reset form fields
    ['donor-name', 'donor-email', 'donor-phone'].forEach(id => {
      const field = document.getElementById(id);
      if (field) field.value = '';
    });

    ['anonymous-donation', 'newsletter-signup'].forEach(id => {
      const checkbox = document.getElementById(id);
      if (checkbox) checkbox.checked = false;
    });

    this.updateSummary();
  }
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize core systems
  new ChangeMakersAnimations();
  new DonationModal();

  // Initialize utilities
  Utils.initBootstrap();
  Utils.initSmoothScrolling();
  Utils.initNavbarScrollEffect();

  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = form.dataset.demoForm || 'This form';
      window.alert(`${name} is a prototype demo. Nothing was submitted.`);
    });
  });
});