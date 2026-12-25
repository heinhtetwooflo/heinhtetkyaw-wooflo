(() => {
  const source = document.getElementById('cursor-mark');
  if (!source || !matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const follower = source.cloneNode(true);
  follower.removeAttribute('id');
  follower.className = 'cursor-echo';
  follower.setAttribute('aria-hidden', 'true');
  document.body.appendChild(follower);

  let targetX = -100;
  let targetY = -100;
  let x = targetX;
  let y = targetY;
  let vx = 0;
  let vy = 0;
  let active = false;
  let frame = 0;
  let lastTime = performance.now();

  const syncState = () => {
    follower.classList.toggle('dragging', source.classList.contains('dragging'));
    follower.classList.toggle('over-logo', source.classList.contains('over-logo'));
  };
  new MutationObserver(syncState).observe(source, { attributes: true, attributeFilter: ['class'] });
  syncState();

  const animate = now => {
    const dt = Math.min(32, now - lastTime) / 16.667;
    lastTime = now;
    const stiffness = .105;
    const damping = .72;
    vx += (targetX - x) * stiffness * dt;
    vy += (targetY - y) * stiffness * dt;
    vx *= damping ** dt;
    vy *= damping ** dt;
    x += vx * dt;
    y += vy * dt;

    const speed = Math.min(2.2, Math.hypot(vx, vy) / 18);
    const angle = Math.hypot(vx, vy) > .2 ? Math.atan2(vy, vx) * 180 / Math.PI : 0;
    follower.style.left = `${x}px`;
    follower.style.top = `${y}px`;
    follower.style.setProperty('--elastic-angle', `${angle}deg`);
    follower.style.setProperty('--elastic-x', String(1 + speed * .38));
    follower.style.setProperty('--elastic-y', String(1 - speed * .13));

    if (active || Math.hypot(targetX - x, targetY - y) > .5) frame = requestAnimationFrame(animate);
    else frame = 0;
  };

  const ensureFrame = () => {
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  };

  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    active = true;
    targetX = event.clientX;
    targetY = event.clientY;
    follower.classList.add('visible');
    syncState();
    ensureFrame();
  }, { passive: true });

  const hide = () => {
    active = false;
    follower.classList.remove('visible');
  };
  document.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('pointerdown', syncState);
  window.addEventListener('pointerup', syncState);
})();
