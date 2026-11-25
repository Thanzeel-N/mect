(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function resetSlideshow(){
    clearInterval(timer);
    const slides = [...document.querySelectorAll('.hero-slide')];
    const pause = document.getElementById('hero-motion');
    if (slides.length < 2 || motion.matches || document.hidden || pause?.checked) return;
    timer = setInterval(() => {
      const current = slides.findIndex(slide => slide.classList.contains('is-active'));
      slides.forEach((slide,index) => slide.classList.toggle('is-active',index === (current + 1) % slides.length));
    }, 3000);
  }
  window.addEventListener('hashchange',resetSlideshow);
  document.addEventListener('visibilitychange',resetSlideshow);
  document.addEventListener('change',event => { if(event.target.id === 'hero-motion') resetSlideshow(); });
  motion.addEventListener('change',resetSlideshow);
  resetSlideshow();
})();
