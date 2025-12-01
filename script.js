// Elements
const navWrap = document.getElementById('navWrap');
const navHighlight = document.getElementById('navHighlight');
const navItems = document.querySelectorAll('.nav-item');
const autoMeter = document.getElementById('autoMeter');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileAutoToggle = document.getElementById('mobileAutoToggle');
const mobileAutoSub = document.getElementById('mobileAutoSub');
const scrollProgress = document.getElementById('scrollProgress');
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Smooth scroll to section
function scrollToId(id){
    const el = document.getElementById(id);
    if(!el) return;
    const rect = el.getBoundingClientRect();
    const absoluteY = window.pageYOffset + rect.top;
    const offset = Math.max(8, parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72);
    window.scrollTo({ top: absoluteY - offset, behavior: 'smooth' });
    closeMobile();
}

// Highlight follow
function updateHighlight(el){
    if(!navHighlight || !el) return;
    const rect = el.getBoundingClientRect();
    const navRect = document.querySelector('.nav-links').getBoundingClientRect();
    navHighlight.style.width = rect.width + 'px';
    navHighlight.style.left = (rect.left - navRect.left) + 'px';
    navHighlight.style.opacity = '1';
}
function resetHighlight(){ navHighlight.style.opacity = '0'; }

navItems.forEach(item=>{
    item.addEventListener('mouseenter', ()=> updateHighlight(item));
    item.addEventListener('mouseleave', ()=> resetHighlight());
    // keyboard support: Enter / Space
    item.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); }
    });
});

// Mega menu hover behavior
if(autoMeter){
    autoMeter.addEventListener('mouseenter', ()=> {
        autoMeter.classList.add('open');
        autoMeter.setAttribute('aria-expanded','true');
    });
    autoMeter.addEventListener('mouseleave', ()=> {
        autoMeter.classList.remove('open');
        autoMeter.setAttribute('aria-expanded','false');
    });

    // for keyboard users: toggle on Enter/Space
    autoMeter.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter' || e.key === ' '){
            e.preventDefault();
            const now = autoMeter.classList.toggle('open');
            autoMeter.setAttribute('aria-expanded', now ? 'true' : 'false');
        }
    });

    // handle clicking mega menu items
    autoMeter.querySelectorAll('.mega-menu-item').forEach(it=>{
        it.addEventListener('click', ()=> {
            const t = it.getAttribute('data-target');
            if(t) scrollToId(t);
            autoMeter.classList.remove('open');
            autoMeter.setAttribute('aria-expanded','false');
        });
    });
}

// Mobile menu toggle
function openMobile(){ 
    hamburger.classList.add('open'); 
    hamburger.setAttribute('aria-expanded','true'); 
    mobileMenu.classList.add('open'); 
    mobileMenu.setAttribute('aria-hidden','false'); 
}

function closeMobile(){ 
    hamburger.classList.remove('open'); 
    hamburger.setAttribute('aria-expanded','false'); 
    mobileMenu.classList.remove('open'); 
    mobileMenu.setAttribute('aria-hidden','true'); 
    mobileAutoSub.style.display = 'none'; 
    mobileAutoSub.setAttribute('aria-hidden','true'); 
    mobileAutoToggle.setAttribute('aria-expanded','false'); 
}

hamburger.addEventListener('click', ()=> mobileMenu.classList.contains('open') ? closeMobile() : openMobile() );

mobileAutoToggle.addEventListener('click', ()=>{
    const showing = mobileAutoSub.style.display === 'block';
    mobileAutoSub.style.display = showing ? 'none' : 'block';
    mobileAutoSub.setAttribute('aria-hidden', showing ? 'true' : 'false');
    mobileAutoToggle.setAttribute('aria-expanded', showing ? 'false' : 'true');
});

document.querySelectorAll('[data-target]').forEach(el=>{
    el.addEventListener('click', (e)=>{
        const t = el.getAttribute('data-target');
        if(t){ e.preventDefault(); scrollToId(t); }
    });
});

// Close mega menu when clicking outside
document.addEventListener('click', (e)=>{
    if(!e.target.closest('.nav')) {
        if(autoMeter){ autoMeter.classList.remove('open'); autoMeter.setAttribute('aria-expanded','false'); }
    }
});

// Shrink navbar and update scroll progress
window.addEventListener('scroll', ()=>{
    if(window.scrollY > 40) navWrap.classList.add('shrink'); else navWrap.classList.remove('shrink');

    const winH = window.innerHeight;
    const docH = document.documentElement.scrollHeight;
    const sc = window.pageYOffset;
    const pct = (sc / (docH - winH)) * 100;
    scrollProgress.style.width = Math.min(100, Math.max(0, pct)) + '%';
});

// Intersection observer for .demo (small entrance)
const io = new IntersectionObserver((entries)=>{
    entries.forEach(en => { if(en.isIntersecting) en.target.classList.add('in-view'); });
}, { threshold: 0.12 });
document.querySelectorAll('.slide-in').forEach(s => io.observe(s));

// keyboard: ESC closes mobile and mega menu
document.addEventListener('keydown', (e)=> {
    if(e.key === 'Escape'){ closeMobile(); if(autoMeter){ autoMeter.classList.remove('open'); autoMeter.setAttribute('aria-expanded','false'); } }
});

// mobile close on resize
window.addEventListener('resize', ()=> {
    const navLinks = document.getElementById('navLinks');
    if(getComputedStyle(navLinks).display !== 'none') closeMobile();
});

// brand click
document.getElementById('brandBtn').addEventListener('click', (e)=> { e.preventDefault(); scrollToId('home'); });

// Theme toggle functionality
themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('light');
    localStorage.setItem('tm-theme', document.documentElement.classList.contains('light') ? 'light' : 'dark');
});

// Load saved theme
const saved = localStorage.getItem('tm-theme');
if(saved === 'light') { document.documentElement.classList.add('light'); }

// make mega menu items keyboard tabbable
document.querySelectorAll('.mega-menu-item').forEach(it => it.setAttribute('tabindex','0') );