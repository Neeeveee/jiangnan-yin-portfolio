// Keep the demos quiet and looping, and avoid decoding off-screen videos.
const beeCueVideos = document.querySelectorAll('.bee-cue-demo-video');
const beeCueMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const beeCueObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target: video, isIntersecting }) => {
    if (isIntersecting && !beeCueMotion.matches && !document.hidden) {
      video.play().catch(() => { /* Keep the poster visible if autoplay is blocked. */ });
    } else {
      video.pause();
    }
  });
}, { threshold: 0.15 });
beeCueVideos.forEach((video) => {
  const playbackRate = Number(video.dataset.playbackRate || 1.5);
  video.defaultPlaybackRate = playbackRate;
  video.playbackRate = playbackRate;
  video.muted = true;
  video.autoplay = !beeCueMotion.matches;
  beeCueObserver.observe(video);
});
function refreshBeeCuePlayback() {
  beeCueVideos.forEach((video) => {
    video.autoplay = !beeCueMotion.matches;
    if (beeCueMotion.matches || document.hidden) video.pause();
    beeCueObserver.unobserve(video);
    beeCueObserver.observe(video);
  });
}
beeCueMotion.addEventListener('change', refreshBeeCuePlayback);
document.addEventListener('visibilitychange', refreshBeeCuePlayback);

// Mark the note that matches what the recording is showing.
beeCueVideos.forEach((video) => {
  const steps = [...video.closest('figure').querySelectorAll('.bee-cue-steps li')];
  if (!steps.length) return;
  const markStep = () => {
    const current = steps.filter((step) => Number(step.dataset.at) <= video.currentTime).pop() || steps[0];
    steps.forEach((step) => step.classList.toggle('is-current', step === current));
  };
  video.addEventListener('timeupdate', markStep);
  markStep();
});

// Reveal each research card once, including individually on narrow screens.
const beeCueCardObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target: card, isIntersecting }) => {
    if (!isIntersecting) return;
    if (!beeCueMotion.matches) {
      card.classList.add('is-arriving');
      card.addEventListener('animationend', () => card.classList.remove('is-arriving'), { once: true });
    }
    beeCueCardObserver.unobserve(card);
  });
}, { threshold: 0.2 });
document.querySelectorAll('.bee-cue-research-cards article').forEach((card) => {
  beeCueCardObserver.observe(card);
});

const beeCueSiteNav = document.querySelector('.bee-cue-site-nav');
if (beeCueSiteNav) {
  const syncBeeCueNavHeight = () => {
    document.body.style.setProperty('--bee-nav-height', `${beeCueSiteNav.getBoundingClientRect().height}px`);
  };
  syncBeeCueNavHeight();
  new ResizeObserver(syncBeeCueNavHeight).observe(beeCueSiteNav);
}
