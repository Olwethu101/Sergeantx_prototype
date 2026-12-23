const trigger = document.querySelector('.menu-trigger');
const menu = document.querySelector('.mega-menu');
const mobileToggle = document.querySelector('.mobile-toggle');
const nav = document.querySelector('.main-nav');

function setMenu(open) {
  if (!trigger || !menu) return;
  trigger.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-hidden', String(!open));
  menu.classList.toggle('open', open);
}
// Hover opens the menu for a mouse only, so a tap on a phone is not counted twice.
let openedByHover = false;
trigger?.addEventListener('pointerenter', e => {
  if (e.pointerType === 'mouse' && !menu.classList.contains('open')) { setMenu(true); openedByHover = true; }
});
trigger?.addEventListener('click', () => {
  if (openedByHover) { openedByHover = false; return; }
  setMenu(!menu.classList.contains('open'));
});
menu?.addEventListener('mouseleave', () => setMenu(false));
document.addEventListener('click', e => {
  if (menu && trigger && !menu.contains(e.target) && !trigger.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { setMenu(false); trigger?.focus(); navDropdowns.forEach(item => { item.classList.remove('open'); item.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded', 'false'); }); }
});
mobileToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('mobile-open');
  if (!open) setMenu(false);
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});

// Company and Resources dropdowns: click/tap, keyboard and outside-click support.
const navDropdowns = [...document.querySelectorAll('.nav-dropdown')];
navDropdowns.forEach(dropdown => {
  const button = dropdown.querySelector('.nav-dropdown-toggle');
  button?.addEventListener('click', () => {
    const willOpen = !dropdown.classList.contains('open');
    navDropdowns.forEach(item => {
      item.classList.remove('open');
      item.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    });
    dropdown.classList.toggle('open', willOpen);
    button.setAttribute('aria-expanded', String(willOpen));
  });
});
document.addEventListener('click', event => {
  navDropdowns.forEach(dropdown => {
    if (!dropdown.contains(event.target)) {
      dropdown.classList.remove('open');
      dropdown.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    }
  });
});

const yearNode = document.querySelector('#year');
if (yearNode) yearNode.textContent = new Date().getFullYear();
// Global motion system: staggered reveals, accessible reduced-motion fallback.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionSelectors = '.section-wrap,.inner-intro,.detail-grid,.package-grid,.quote-section,.contact-grid,.faq-section,.portfolio-note,.testimonial-placeholder,.team-grid-section,.team-values,.review-grid-section,.review-standards,.pricing-preview,.estimate-section,.home-team-preview,.home-reviews,.contact-trust,.article-body,.closing-cta,.service-ticker,.service-cards,.project-grid,.article-grid';
document.querySelectorAll(motionSelectors).forEach((el, index) => {
  el.classList.add('motion-reveal');
  if (index % 3 === 1) el.dataset.motion = 'left';
  else if (index % 3 === 2) el.dataset.motion = 'right';
});
document.querySelectorAll('.service-cards,.detail-grid,.package-grid,.mega-grid,.project-grid,.article-grid').forEach(group => {
  group.classList.add('stagger-children');
  [...group.children].forEach((child, index) => child.style.setProperty('--stagger-index', index));
});
const revealTargets = document.querySelectorAll('.reveal, .motion-reveal, .stagger-children');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealTargets.forEach(el => el.classList.add('is-visible'));
} else {
  revealTargets.forEach(el => {
    if (!el.classList.contains('stagger-children')) el.classList.add('motion-reveal');
    [...el.children].forEach((child, index) => child.style.setProperty('--stagger-index', index));
  });
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13, rootMargin: '0px 0px -45px 0px' });
  revealTargets.forEach(el => revealObserver.observe(el));
}

// Keep the mobile mega menu usable: tap toggles it; Escape closes it.

// Lightweight accessible testimonial statement carousel.
const quoteSlides = [...document.querySelectorAll('.quote-slide')];
let quoteIndex = 0;
function showQuote(next) {
  if (!quoteSlides.length) return;
  quoteIndex = (next + quoteSlides.length) % quoteSlides.length;
  quoteSlides.forEach((slide, index) => slide.classList.toggle('active', index === quoteIndex));
  const count = document.querySelector('.quote-current');
  if (count) count.textContent = String(quoteIndex + 1).padStart(2, '0');
}
document.querySelector('.testimonial-prev')?.addEventListener('click', () => showQuote(quoteIndex - 1));
document.querySelector('.testimonial-next')?.addEventListener('click', () => showQuote(quoteIndex + 1));



// Interactive service estimate builder (no payment or booking is taken here).
const estimateChecks = [...document.querySelectorAll('.estimate-options input[type="checkbox"]')];
const estimateTotal = document.querySelector('#estimateTotal');
const estimateCount = document.querySelector('#estimateCount');
const estimateWhatsApp = document.querySelector('#estimateWhatsApp');
const clearEstimate = document.querySelector('#clearEstimate');
function updateEstimate() {
  const selected = estimateChecks.filter(item => item.checked);
  const total = selected.reduce((sum, item) => sum + Number(item.dataset.price || 0), 0);
  if (estimateTotal) estimateTotal.textContent = `R${total.toLocaleString('en-ZA')}`;
  if (estimateCount) estimateCount.textContent = `${selected.length} service${selected.length === 1 ? '' : 's'} selected`;
  if (estimateWhatsApp) {
    const lines = selected.map(item => `- ${item.value}: R${item.dataset.price}`);
    const message = selected.length
      ? `Hi SergeantX, please confirm a quote for these services:\n${lines.join('\n')}\n\nEstimated total: R${total}. I understand this is indicative only.`
      : 'Hi SergeantX, I would like help choosing the right service and getting a quote.';
    estimateWhatsApp.href = `https://wa.me/27637055394?text=${encodeURIComponent(message)}`;
  }
}
estimateChecks.forEach(item => item.addEventListener('change', updateEstimate));
clearEstimate?.addEventListener('click', () => {
  estimateChecks.forEach(item => { item.checked = false; });
  updateEstimate();
});
updateEstimate();

// Enquiry forms prepare an email for review. A verified recipient must be configured first.
const quoteForm = document.querySelector('#quoteForm');
const quoteService = document.querySelector('#quoteService');
const formNote = document.querySelector('#formNote');
const enquiryEmail = window.SERGEANTX_CONFIG?.enquiryEmail?.trim() || '';

if (quoteService) {
  const params = new URLSearchParams(location.search);
  const requested = params.get('service');
  if (requested) {
    // Button names that differ from the dropdown options.
    const aliases = {
      'launch website package': 'Starter Website',
      'business website package': 'Business Website',
      'commerce website package': 'Ecommerce Website',
      'essential hosting': 'Basic Hosting',
      'performance hosting': 'Premium Hosting',
      'essential website care': 'Website Maintenance',
      'business website care': 'Website Maintenance',
      'complete website care': 'Website Maintenance',
      'slow computer': 'IT Support & Repairs',
      'computer not starting': 'IT Support & Repairs',
      'errors and crashes': 'IT Support & Repairs',
      'device setup': 'IT Support & Repairs',
      'pc and hardware': 'PC & Hardware Solutions'
    };
    const wanted = (aliases[requested.toLowerCase()] || requested).toLowerCase();
    const match = [...quoteService.options].find(option => option.text.toLowerCase() === wanted);
    if (match) quoteService.value = match.value;
    const field = quoteForm?.querySelector('[name="details"]');
    if (match && field && wanted !== requested.toLowerCase()) field.value = `I am interested in: ${requested}.`;
  }
  const item = params.get('item');
  const itemField = quoteForm?.querySelector('[name="details"]');
  if (item && itemField) itemField.value = `I would like a quote for: ${item}.`;
  const requestedPackage = params.get('package');
  const detailsField = quoteForm?.querySelector('[name="details"]');
  if (requestedPackage && detailsField) {
    detailsField.value = `I am interested in the ${requestedPackage} computer maintenance package. Please assess my device and provide a quotation.`;
  }
}

quoteForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;
  const data = new FormData(quoteForm);
  const subjectText = `SergeantX enquiry — ${data.get('service') || 'Website enquiry'}`;
  const bodyText = [...data.entries()].map(([key, value]) => `${key}: ${value}`).join('\n');
  if (enquiryEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiryEmail)) {
    if (formNote) {
      formNote.textContent = 'Your email application should open with the enquiry prepared. Review it and press Send to submit.';
      formNote.setAttribute('role', 'status');
    }
    window.location.href = `mailto:${enquiryEmail}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
    return;
  }
  const whatsappNumber = window.SERGEANTX_CONFIG?.whatsappNumber?.replace(/\D/g, '') || '';
  if (whatsappNumber) {
    if (formNote) {
      formNote.textContent = 'WhatsApp will open with your enquiry prepared. Review the message and press Send to submit it.';
      formNote.setAttribute('role', 'status');
    }
    window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(subjectText + '\n\n' + bodyText)}`;
    return;
  }
  if (formNote) {
    formNote.textContent = 'Online enquiries are not configured yet. Please contact SergeantX directly.';
    formNote.setAttribute('role', 'alert');
  }
});
