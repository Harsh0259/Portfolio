/* =============================================================
   script.js — Portfolio Interactivity
   Author: [Your Name]

   What this file does:
   1. Sticky navbar shadow on scroll
   2. Mobile menu toggle (hamburger ↔ X)
   3. Active nav link highlighting based on scroll position
   4. Scroll-reveal animations for section content
   5. Skill-bar animation when Skills section enters view
   ============================================================= */

(function () {
  'use strict';

  /* -----------------------------------------------------------
     UTILITY: throttle
     Limits how often a function can be called (for scroll events).
     ----------------------------------------------------------- */
  function throttle(fn, wait) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  }


  /* -----------------------------------------------------------
     1. NAVBAR — add shadow when page is scrolled
     ----------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  function updateNavbar() {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', throttle(updateNavbar, 50));
  updateNavbar(); // run once on load


  /* -----------------------------------------------------------
     2. MOBILE MENU TOGGLE
     ----------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  navToggle.addEventListener('click', function () {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    // Accessibility: tell screen readers if menu is expanded
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  // Close menu when a nav link is clicked (mobile)
  navLinks.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', false);
    });
  });


  /* -----------------------------------------------------------
     3. ACTIVE NAV LINK — highlights the link for the current section
     Uses IntersectionObserver so it works without scroll math.
     ----------------------------------------------------------- */
  const sections  = document.querySelectorAll('section[id]');
  const navItems  = document.querySelectorAll('.nav-link[href^="#"]');

  // Map section ID → nav link element for fast lookup
  const navMap = {};
  navItems.forEach(function (link) {
    const id = link.getAttribute('href').slice(1); // strip the #
    navMap[id] = link;
  });

  // Observe each section; fire when it's ≥ 40% in the viewport
  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Remove 'active' from all nav links
          navItems.forEach(function (l) { l.classList.remove('active'); });
          // Add 'active' to the link matching the visible section
          const activeLink = navMap[entry.target.id];
          if (activeLink) activeLink.classList.add('active');
        }
      });
    },
    {
      rootMargin: '-10% 0px -55% 0px', // trigger when section is ~35% into view
      threshold: 0
    }
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });


  /* -----------------------------------------------------------
     4. SCROLL REVEAL — fade-in cards/elements as they enter view
     Add class="reveal" (and optionally data-delay="1") to any
     element in the HTML to make it animate in.
     ----------------------------------------------------------- */

  // Mark all cards as reveal targets automatically
  // (in addition to any elements that already have the class in HTML)
  const autoReveal = [
    '.skill-card',
    '.project-card',
    '.extra-card',
    '.bio-facts',
    '.contact-item',
    '.timeline-item'
  ];

  autoReveal.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (el, i) {
      el.classList.add('reveal');
      // Stagger siblings: delay index 1-6 loops
      el.setAttribute('data-delay', (i % 6) + 1);
    });
  });

  // Observer that adds .visible when element enters viewport
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // animate once only
        }
      });
    },
    {
      rootMargin: '0px 0px -60px 0px', // trigger 60px before bottom edge
      threshold: 0.1
    }
  );

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });


  /* -----------------------------------------------------------
     5. SKILL BARS — animate width when Skills section is visible
     The CSS uses transform: scaleX(0) → scaleX(1) triggered by
     adding class .animate to each .skill-fill element.
     ----------------------------------------------------------- */
  const skillsSection = document.getElementById('skills');
  const skillFills    = document.querySelectorAll('.skill-fill');

  let skillsAnimated = false;

  const skillObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !skillsAnimated) {
          skillsAnimated = true;
          // Stagger each bar slightly
          skillFills.forEach(function (bar, i) {
            setTimeout(function () {
              bar.classList.add('animate');
            }, i * 80);
          });
          skillObserver.disconnect(); // only animate once
        }
      });
    },
    { threshold: 0.2 }
  );

  if (skillsSection) {
    skillObserver.observe(skillsSection);
  }


  /* -----------------------------------------------------------
     6. SMOOTH SCROLL FALLBACK
     Modern browsers handle smooth scroll via CSS (scroll-behavior),
     but this adds a JS fallback for older browsers.
     ----------------------------------------------------------- */
  if (!('scrollBehavior' in document.documentElement.style)) {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = anchor.getAttribute('href').slice(1);
        const target   = document.getElementById(targetId);
        if (target) {
          const navHeight = navbar ? navbar.offsetHeight : 0;
          const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
  }

})(); // End IIFE