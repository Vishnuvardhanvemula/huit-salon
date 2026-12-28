/* ==========================================================================
   HUIT Salon & Academy — Interactive Script
   Update placeholder links in HUIT_CONFIG when final URLs are ready.
   ========================================================================== */

const HUIT_CONFIG = {
  whatsappNumber: '919731218886',
  phoneDisplay: '+91 97312 18886',
  googleReviewsUrl: 'https://share.google/uDUKUZwq45a32N0Cm',
  instagramUrl: 'https://www.instagram.com/huit.salon/',
  facebookUrl: '',      // [PLACEHOLDER: FACEBOOK_URL]
  youtubeUrl: ''        // [PLACEHOLDER: YOUTUBE_URL]
};

const VALID_TIME_SLOTS = [
  'Morning (09:00 AM – 12:30 PM)',
  'Afternoon (12:30 PM – 05:00 PM)',
  'Evening (05:00 PM – 10:15 PM)'
];

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initScrollReveal();
  initPlaceholderLinks();
  initBookingModal();
  initFilterGroups();
  initAccordions();
  initContactTabs();
  initInlineBookingForm();
  initAcademyEnquiryForms();
});

/* Sticky header elevation on scroll */
function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* Mobile drawer toggle */
function initMobileNav() {
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileNav');
  if (!toggle || !drawer) return;

  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('is-open');
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    drawer.classList.toggle('is-open', !isOpen);
  });

  drawer.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* Subtle reveal animation */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* Wire config-driven external URLs cleanly */
function initPlaceholderLinks() {
  const map = [
    ['googleReviewsLink', HUIT_CONFIG.googleReviewsUrl],
    ['footerReviewsLink', HUIT_CONFIG.googleReviewsUrl],
    ['instagramLink', HUIT_CONFIG.instagramUrl],
    ['galleryInstagramLink', HUIT_CONFIG.instagramUrl],
    ['facebookLink', HUIT_CONFIG.facebookUrl],
    ['youtubeLink', HUIT_CONFIG.youtubeUrl]
  ];

  map.forEach(([id, url]) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (url) {
      el.href = url;
    } else {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Link coming soon. Please contact HUIT Salon & Academy at ' + HUIT_CONFIG.phoneDisplay + '.');
      });
    }
  });
}

/* Helper to populate operating-hour select elements */
function populateTimeSlots(selectEl) {
  if (!selectEl) return;
  VALID_TIME_SLOTS.forEach((slot) => {
    const opt = document.createElement('option');
    opt.value = slot;
    opt.textContent = slot;
    selectEl.appendChild(opt);
  });
}

/* Helper to build WhatsApp Salon Booking message */
function wireSalonBookingForm({ form, nameId, phoneId, dateId, timeId, notesId, copyBtn, feedbackEl }) {
  if (!form) return;
  const timeSelect = document.getElementById(timeId);
  const dateInput = document.getElementById(dateId);
  populateTimeSlots(timeSelect);

  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  const buildMessage = () => {
    const name = document.getElementById(nameId).value.trim();
    const phone = document.getElementById(phoneId).value.trim();
    const date = dateInput ? dateInput.value : '';
    const time = timeSelect ? timeSelect.value : '';
    const notes = document.getElementById(notesId).value.trim();
    const selectedEl = form.querySelector('[name="selectedService"]');
    const selectedService = selectedEl ? selectedEl.value.trim() : '';
    const services = Array.from(form.querySelectorAll('input[name="services"]:checked'))
      .map((cb) => cb.value);

    const combined = [selectedService, ...services].filter(Boolean);

    return [
      'Hello HUIT Salon & Academy,',
      'I would like to book a salon appointment:',
      name ? `• Name: ${name}` : '',
      phone ? `• Phone: ${phone}` : '',
      date ? `• Date: ${date}` : '',
      time ? `• Time Slot: ${time}` : '',
      selectedService ? `• Selected Service: ${selectedService}` : '',
      services.length ? `• Additional Categories: ${services.join(', ')}` : (!combined.length ? '• Services: Consultation' : ''),
      notes ? `• Notes: ${notes}` : ''
    ].filter(Boolean).join('\n');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById(nameId).value.trim();
    const phone = document.getElementById(phoneId).value.trim();
    const date = dateInput ? dateInput.value : '';
    const time = timeSelect ? timeSelect.value : '';

    if (!name || !phone || !date || !time) {
      feedbackEl.style.color = '#9B2C2C';
      feedbackEl.textContent = 'Please fill in your name, phone, date, and preferred time slot.';
      return;
    }

    const url = `https://wa.me/${HUIT_CONFIG.whatsappNumber}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, '_blank', 'noopener');
    feedbackEl.style.color = '#1E6B47';
    feedbackEl.textContent = 'Opening WhatsApp with your booking details...';
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildMessage());
        feedbackEl.style.color = '#1E6B47';
        feedbackEl.textContent = 'Booking message copied! You can paste it into WhatsApp or SMS.';
      } catch {
        feedbackEl.style.color = '#7A5C38';
        feedbackEl.textContent = 'Copy failed — please use "Send on WhatsApp" instead.';
      }
    });
  }
}

/* Salon WhatsApp Booking Modal */
function initBookingModal() {
  const modal = document.getElementById('bookingModal');
  const closeBtn = document.getElementById('closeBooking');
  const form = document.getElementById('bookingForm');
  const copyBtn = document.getElementById('copyBookingBtn');
  const feedback = document.getElementById('bookingFeedback');

  if (!modal || !form) return;

  wireSalonBookingForm({
    form,
    nameId: 'bookName',
    phoneId: 'bookPhone',
    dateId: 'bookDate',
    timeId: 'bookTime',
    notesId: 'bookNotes',
    copyBtn,
    feedbackEl: feedback
  });

  const openModal = () => {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (feedback) feedback.textContent = '';
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });
}

/* Inline Salon Booking Form on contact.html */
function initInlineBookingForm() {
  const form = document.getElementById('contactBookingForm');
  if (!form) return;
  wireSalonBookingForm({
    form,
    nameId: 'cBookName',
    phoneId: 'cBookPhone',
    dateId: 'cBookDate',
    timeId: 'cBookTime',
    notesId: 'cBookNotes',
    copyBtn: document.getElementById('cCopyBookingBtn'),
    feedbackEl: document.getElementById('cBookingFeedback')
  });

  // Map a specific service name to its matching checkbox category value(s)
  const getMatchingCategories = (raw) => {
    const s = (raw || '').toLowerCase();
    const matches = [];
    if (!s) return matches;

    // Haircuts & Styling
    if (/(haircut|skin fade|buzz cut|junior haircut|hair style|styling|blowdry|shampoo set|sleek)/.test(s)) {
      matches.push('Haircut & Styling');
    }
    // Beard & Shaving
    if (/(beard|shaving|mustache|trimming)/.test(s)) {
      matches.push('Beard & Grooming');
    }
    // Colouring
    if (/(colour|color|highlight|balayage)/.test(s)) {
      matches.push('Hair Colouring');
    }
    // Treatments
    if (/(smoothening|straightening|rebonding|botox|keratin|nanoplastia|hair spa|scalp|treatment)/.test(s)) {
      matches.push('Hair Treatments');
    }
    // Skin / Facial
    if (/(facial|cleanup|skin|grooming)/.test(s) && !/(skin fade|beard|wax|thread|d-tan|bleach|manicure|pedicure)/.test(s)) {
      matches.push('Facial & Skin Care');
    }
    // D-Tan / Bleach
    if (/(d-tan|dtan|bleach)/.test(s)) {
      matches.push('D-Tan / Cream Bleach');
    }
    // Waxing / Threading
    if (/(waxing|threading|eyebrow)/.test(s)) {
      matches.push('Waxing / Threading');
    }
    // Manicure & Pedicure
    if (/(manicure|pedicure|nail)/.test(s)) {
      matches.push('Manicure & Pedicure');
    }
    // Broad category card from index.html ("Skin, Beauty & Grooming")
    if (s.includes('skin, beauty & grooming')) {
      return ['Facial & Skin Care'];
    }
    return matches;
  };

  const applyCategorySelection = (serviceText) => {
    const cats = getMatchingCategories(serviceText);
    if (!cats.length) return;
    form.querySelectorAll('input[name="services"]').forEach((cb) => {
      if (cats.includes(cb.value)) cb.checked = true;
    });
  };

  // Prefill Selected Service & auto-check matching category when redirected from Book button
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  const serviceInput = document.getElementById('cBookService');
  if (serviceParam && serviceInput) {
    const cleaned = serviceParam.trim();
    serviceInput.value = cleaned;
    applyCategorySelection(cleaned);
    const salonTab = document.querySelector('[data-tab="salonPane"]');
    if (salonTab) salonTab.click();
    setTimeout(() => {
      serviceInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      serviceInput.focus();
    }, 150);
  }

  // Also auto-check matching category as the user types a service name
  if (serviceInput) {
    serviceInput.addEventListener('change', () => applyCategorySelection(serviceInput.value));
  }
}

/* Academy Admission / Fee Enquiry Forms (academy.html & contact.html) */
function initAcademyEnquiryForms() {
  document.querySelectorAll('[data-academy-form]').forEach((form) => {
    const feedback = form.querySelector('.copy-feedback');
    const copyBtn = form.querySelector('[data-copy-academy]');

    const buildMessage = () => {
      const name = form.querySelector('[name="fullName"]').value.trim();
      const phone = form.querySelector('[name="phone"]').value.trim();
      const email = form.querySelector('[name="email"]').value.trim();
      const course = form.querySelector('[name="course"]').value;
      const batch = form.querySelector('[name="batch"]').value;
      const experienceEl = form.querySelector('[name="experience"]');
      const experience = experienceEl ? experienceEl.value : '';
      const message = form.querySelector('[name="message"]').value.trim();

      return [
        'Hello HUIT Academy,',
        'I would like to enquire about admission and course fees:',
        name ? `• Name: ${name}` : '',
        phone ? `• Phone: ${phone}` : '',
        email ? `• Email: ${email}` : '',
        course ? `• Course / Program: ${course}` : '',
        batch ? `• Preferred Batch: ${batch}` : '',
        experience ? `• Previous Experience: ${experience}` : '',
        message ? `• Message: ${message}` : ''
      ].filter(Boolean).join('\n');
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="fullName"]').value.trim();
      const phone = form.querySelector('[name="phone"]').value.trim();

      if (!name || !phone) {
        feedback.style.color = '#9B2C2C';
        feedback.textContent = 'Please enter your full name and phone number.';
        return;
      }

      const url = `https://wa.me/${HUIT_CONFIG.whatsappNumber}?text=${encodeURIComponent(buildMessage())}`;
      window.open(url, '_blank', 'noopener');
      feedback.style.color = '#1E6B47';
      feedback.textContent = 'Opening WhatsApp with your academy enquiry...';
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(buildMessage());
          feedback.style.color = '#1E6B47';
          feedback.textContent = 'Enquiry message copied! You can paste it into WhatsApp or SMS.';
        } catch {
          feedback.style.color = '#7A5C38';
          feedback.textContent = 'Copy failed — please use "Send Enquiry on WhatsApp" instead.';
        }
      });
    }
  });
}

/* Generic Filter Tabs (Services, Academy Courses, Gallery) */
function initFilterGroups() {
  document.querySelectorAll('[data-filter-group]').forEach((bar) => {
    const targetSelector = bar.getAttribute('data-filter-target');
    const items = document.querySelectorAll(targetSelector);
    const tabs = bar.querySelectorAll('.filter-tab');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.getAttribute('data-filter');
        tabs.forEach((t) => {
          t.classList.toggle('is-active', t === tab);
          t.setAttribute('aria-selected', String(t === tab));
        });
        items.forEach((item) => {
          const cat = item.getAttribute('data-category');
          const show = filter === 'all' || cat === filter;
          item.classList.toggle('is-hidden', !show);
        });
      });
    });
  });
}

/* Accessible FAQ Accordion (academy.html) */
function initAccordions() {
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panelId = btn.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);
      btn.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.classList.toggle('is-open', !expanded);
    });
  });
}

/* Contact Page Tab Switcher (Salon Booking vs Academy Admission) */
function initContactTabs() {
  const tabBar = document.querySelector('[data-contact-tabs]');
  if (!tabBar) return;

  const tabs = tabBar.querySelectorAll('.contact-tab');
  const panes = document.querySelectorAll('.tab-pane');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panes.forEach((pane) => {
        pane.classList.toggle('is-active', pane.id === target);
      });
    });
  });
}
