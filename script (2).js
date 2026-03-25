// script.js — Particle background, typing effect, Intersection Observer for reveal & skills, contact validation

// -----------------------------
// Utilities
// -----------------------------
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

// -----------------------------
// TYPING EFFECT
// -----------------------------
const professions = ['Frontend Developer', 'UI/UX Designer', 'Creative Coder', 'Full-stack Enthusiast'];
const typedEl = document.getElementById('typed');
const cursorEl = document.querySelector('.cursor');

let typeIndex = 0;
let charIndex = 0;
let deleting = false;
const TYPING_SPEED = 90;
const DELETING_SPEED = 45;
const PAUSE_AFTER = 1400;

function typeLoop() {
  const current = professions[typeIndex % professions.length];
  if (!deleting) {
    typedEl.textContent = current.slice(0, ++charIndex);
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, PAUSE_AFTER);
      return;
    }
    setTimeout(typeLoop, TYPING_SPEED);
  } else {
    typedEl.textContent = current.slice(0, --charIndex);
    if (charIndex === 0) {
      deleting = false;
      typeIndex++;
      setTimeout(typeLoop, 300);
      return;
    }
    setTimeout(typeLoop, DELETING_SPEED);
  }
}
document.addEventListener('DOMContentLoaded', () => {
  typeLoop();
});

// -----------------------------
// PARTICLE BACKGROUND (Canvas)
// -----------------------------
class Particle {
  constructor(width, height){
    this.reset(width, height);
  }
  reset(w,h){
    this.x = Math.random()*w;
    this.y = Math.random()*h;
    const speed = 0.15 + Math.random()*0.6;
    const dir = Math.random()*Math.PI*2;
    this.vx = Math.cos(dir)*speed;
    this.vy = Math.sin(dir)*speed;
    this.r = 0.4 + Math.random()*1.8;
    this.alpha = 0.06 + Math.random()*0.18;
  }
  update(w,h){
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < -10 || this.x > w+10 || this.y < -10 || this.y > h+10) this.reset(w,h);
  }
}

(function initParticles(){
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w=0,h=0;
  const density = 0.7; // tweak for number of particles

  function resize(){
    w = canvas.width = canvas.clientWidth * devicePixelRatio;
    h = canvas.height = canvas.clientHeight * devicePixelRatio;
    canvas.style.width = canvas.clientWidth + 'px';
    canvas.style.height = canvas.clientHeight + 'px';
    const count = Math.max(15, Math.floor((canvas.clientWidth * canvas.clientHeight) / 10000 * density));
    particles = new Array(count).fill().map(()=> new Particle(w,h));
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(){
    ctx.clearRect(0,0,w,h);
    // subtle gradient background overlay (optional)
    // draw particles
    for (let p of particles){
      ctx.beginPath();
      ctx.fillStyle = `rgba(0,229,255,${p.alpha})`;
      ctx.arc(p.x, p.y, p.r*devicePixelRatio, 0, Math.PI*2);
      ctx.fill();
    }

    // connect close particles with faint lines
    for (let i=0;i<particles.length;i++){
      for (let j=i+1;j<particles.length;j++){
        const a = particles[i], b = particles[j];
        const dx = a.x-b.x, dy = a.y-b.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 90*devicePixelRatio){
          ctx.beginPath();
          const alpha = Math.max(0, 0.12 - (dist/(90*devicePixelRatio))*0.12);
          ctx.strokeStyle = `rgba(0,229,255,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // update
    for (let p of particles) p.update(w,h);
    requestAnimationFrame(draw);
  }
  draw();
})();

// -----------------------------
// INTERSECTION OBSERVER: reveal & progress bars
// -----------------------------
document.addEventListener('DOMContentLoaded', () => {
  const reveals = $$('.reveal');

  const obsOptions = {threshold: 0.12};
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, obsOptions);

  reveals.forEach(r => observer.observe(r));

  // For project cards we want slight stagger + additional class for hover/scale
  const projects = $$('.project-card');
  const projObserver = new IntersectionObserver((entries, obs2) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(()=> {
          entry.target.classList.add('revealed');
        }, i * 70);
        obs2.unobserve(entry.target);
      }
    });
  }, {threshold:0.08});
  projects.forEach(p => projObserver.observe(p));

  // Skills progress fill when skills section visible
  const skillSection = document.getElementById('skills');
  if (skillSection){
    const skillsObserver = new IntersectionObserver((entries, obs3) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          const bars = $$('.progress-bar', skillSection);
          bars.forEach((bar, idx) => {
            const level = bar.dataset.level || 0;
            setTimeout(()=> {
              bar.style.width = level + '%';
            }, idx * 120);
          });
          obs3.unobserve(entry.target);
        }
      });
    }, {threshold:0.25});
    skillsObserver.observe(skillSection);
  }
});

// -----------------------------
// CONTACT FORM: validation + feedback
// -----------------------------
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const resultEl = document.getElementById('formResult');

  function validateEmail(email){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // clear errors
    $$('.error', form).forEach(s => s.textContent = '');
    resultEl.textContent = '';

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    let valid = true;
    if (!name){
      $('#name', form).closest = null;
      form.querySelector('#name').closest('label').querySelector('.error').textContent = 'Nama dibutuhkan';
      valid = false;
    }
    if (!email || !validateEmail(email)){
      form.querySelector('#email').closest('label').querySelector('.error').textContent = 'Email tidak valid';
      valid = false;
    }
    if (!message || message.length < 10){
      form.querySelector('#message').closest('label').querySelector('.error').textContent = 'Tolong tulis pesan minimal 10 karakter';
      valid = false;
    }

    if (!valid) {
      resultEl.textContent = 'Periksa input Anda.';
      resultEl.style.color = '#ffb4b4';
      return;
    }

    // Simulate sending
    resultEl.textContent = 'Mengirim...';
    resultEl.style.color = 'var(--muted)';
    setTimeout(()=> {
      resultEl.textContent = 'Pesan terkirim! Terima kasih.';
      resultEl.style.color = 'lightgreen';
      form.reset();
      // reset floating labels (force visual)
      $$('.label', form).forEach(l => {
        // no-op, input placeholder state controls label position
      });
    }, 900);
  });

  // Make label float when user types:
  $$('.form-field input, .form-field textarea').forEach(inp => {
    inp.addEventListener('input', e => {
      // no extra code required; CSS uses :not(:placeholder-shown)
    });
  });
});

// -----------------------------
// Small helpers: set year and smooth interactions
// -----------------------------
document.addEventListener('DOMContentLoaded', () => {
  const year = new Date().getFullYear();
  document.getElementById('year').textContent = year;
});

// Optional: keep cursor blinking while typing (CSS handles it)
// End of script