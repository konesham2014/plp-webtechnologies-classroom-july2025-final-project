(function () {
  'use strict';

  /*helper utilities*/
  function q(sel, ctx = document) { return ctx.querySelector(sel); }
  function qa(sel, ctx = document) { return Array.from((ctx || document).querySelectorAll(sel)); }
  function randInt(min, max){ return Math.floor(Math.random() * (max - min + 1)) + min; }
  function randomRgb(){ return `rgb(${randInt(0,255)}, ${randInt(0,255)}, ${randInt(0,255)})`; }

  /*smooth page transitions (fade)*/
  document.documentElement.classList.add('page-ready');

  /*slider*/
  const slider = q('#slider');
  if(slider){
    const slides = qa('.slide', slider);
    let sIndex = 0;
    const show = idx => {
      slides.forEach((sl,i)=> sl.classList.toggle('active', i===idx));
    };
    show(sIndex);
    // auto rotate
    setInterval(()=>{
      sIndex = (sIndex + 1) % slides.length;
      show(sIndex);
    }, 4000);
  }

  /*auto rotating gallery*/
  const gallery = q('#autoGallery');
  if(gallery){
    let shift=0;
    setInterval(()=>{
      shift = (shift + 1) % gallery.children.length;
      gallery.style.transform = `translateX(-${shift * 232}px)`;
    }, 2500);
  }

  /*mobile menu toggle*/
  const navToggle = q('#navToggle');
  const mainNav = q('#mainNav');
  if(navToggle && mainNav){
    navToggle.addEventListener('click', ()=>{
      const open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  /*dark mode*/
  const themeToggle = q('#themeToggle');
  const storageKey = 'senait-theme';
  const applyTheme = isDark => {
    document.documentElement.style.setProperty('--bg', isDark ? '#0f1620' : '#f6f8fb');
    document.documentElement.style.setProperty('--card', isDark ? '#0b1220' : '#fff');
    document.body.style.color = isDark ? '#e6eef6' : '#111';
    if(themeToggle) themeToggle.textContent = isDark ? 'Light' : 'Dark';
    if(themeToggle) themeToggle.setAttribute('aria-pressed', String(isDark));
  };
  // init
  let isDark = localStorage.getItem(storageKey) === 'dark';
  applyTheme(isDark);
  if(themeToggle){
    themeToggle.addEventListener('click', ()=>{
      isDark = !isDark;
      localStorage.setItem(storageKey, isDark ? 'dark' : 'light');
      applyTheme(isDark);
    });
  }

  /*modal*/
  const promoModal = q('#promoModal');
  const openPromo = q('#openPromo');
  if(openPromo && promoModal){
    const closeBtn = promoModal.querySelector('.modal-close');
    const panel = promoModal.querySelector('.modal-panel');
    openPromo.addEventListener('click', ()=> promoModal.setAttribute('aria-hidden','false'));
    closeBtn.addEventListener('click', ()=> promoModal.setAttribute('aria-hidden','true'));
    // claim promo closes modal and writes localStorage as 'claimed'
    q('#claimPromo').addEventListener('click', ()=>{
      localStorage.setItem('promo-claimed', 'true');
      promoModal.setAttribute('aria-hidden','true');
      alert('Promo claimed please show this at checkout.');
    });
  }

  /*contact form validation*/
  const contactForm = q('#contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = q('#cname').value.trim();
      const email = q('#cemail').value.trim();
      const message = q('#cmessage').value.trim();
      let valid = true;
      // simple validations
      if(name.length < 2){ q('#nameError').textContent = 'Please enter your name (2+ chars).'; valid = false; } else { q('#nameError').textContent = ''; }
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!emailRe.test(email)){ q('#emailError').textContent = 'Enter a valid email.'; valid = false; } else { q('#emailError').textContent = ''; }
      if(message.length < 10){ q('#messageError').textContent = 'Message too short.'; valid = false; } else { q('#messageError').textContent = ''; }
      if(!valid) return;
      // fake submit behavior
      q('#formSuccess').textContent = 'Thanks — we received your message.';
      contactForm.reset();
    });
  }

  /*scroll animations*/
  const animateTargets = qa('[data-animate]');
  const onScroll = ()=>{
    const top = window.innerHeight * 0.85;
    animateTargets.forEach(el=>{
      const r = el.getBoundingClientRect();
      if(r.top < top) el.classList.add('visible');
    });
  };
  window.addEventListener('scroll', onScroll);
  onScroll();

  /*rotation controls and flip action*/
  // Using event delegation for add-to-cart and other page-level controls
  document.body.addEventListener('click', (ev)=>{
    const t = ev.target;
    if(t.matches('.add-to-cart')){
      // simple cart add animation
      t.textContent = 'Added';
      t.disabled = true;
    }
    if(t.matches('.add-cart')){
      const title = t.closest('.product').querySelector('h4').textContent;
      const li = document.createElement('li'); li.textContent = title; q('#cartList').appendChild(li);
      // update total naive
      const total = (Number(q('#cartTotal').textContent.replace(/[\$ ,Total:]/g,'')) || 0) + 10;
      q('#cartTotal').textContent = `Total: $${total.toFixed(2)}`;
    }
  });

  /*daily special generator*/
  const specials = ['Caramel Latte', 'Honey Cappuccino', 'Vanilla Cold Brew', 'Pumpkin Spice'];
  const today = new Date().toLocaleDateString();
  const specialIndex = randInt(0, specials.length - 1);
  const todaysSpecial = specials[specialIndex];
  // expose to page
  const promoText = q('#promoText');
  if(promoText) promoText.textContent = `${todaysSpecial} — 20% off today (${today})`;

  /*small utilities for other pages*/
  qa('.js-flipable').forEach(el=>{
    el.addEventListener('click', ()=> el.classList.toggle('flip'));
  });

  // simple smooth link scrolling
  qa('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const href = a.getAttribute('href');
      if(href.startsWith('#')){
        const target = q(href); if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth'}); }
      }
    });
  });

  
  window.__senait = {randInt, randomRgb};

})();
