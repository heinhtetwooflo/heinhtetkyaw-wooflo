(() => {
  const source = document.getElementById('cursor-mark');
  if (!source || !matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const echoes = Array.from({ length: 4 }, (_, index) => {
    const node = source.cloneNode(true);
    node.removeAttribute('id');
    node.className = 'cursor-echo';
    node.setAttribute('aria-hidden', 'true');
    node.style.setProperty('--echo-opacity', String(.25 - index * .045));
    node.style.setProperty('--echo-scale', String(.94 - index * .09));
    node.classList.toggle('dot-cursor', getComputedStyle(source.querySelector('svg') || source).display === 'none');
    document.body.appendChild(node);
    return { node, x: -100, y: -100 };
  });

  const followRates = [.42, .36, .31, .27];
  let target = null;
  let frame = 0;
  const step = () => {
    frame = 0;
    if (!target) return;
    let leader = target;
    echoes.forEach((echo, index) => {
      const follow = followRates[index];
      echo.x += (leader.x - echo.x) * follow;
      echo.y += (leader.y - echo.y) * follow;
      echo.node.style.left = `${echo.x - 14}px`;
      echo.node.style.top = `${echo.y - 14}px`;
      leader = echo;
    });
    if (echoes.some(echo => Math.hypot(echo.x - target.x, echo.y - target.y) > .55)) {
      frame = requestAnimationFrame(step);
    }
  };

  const syncState = () => {
    const svg = source.querySelector('svg');
    const dotCursor = svg ? getComputedStyle(svg).display === 'none' : getComputedStyle(source).display === 'none';
    echoes.forEach(({ node }) => {
      node.classList.toggle('dot-cursor', dotCursor);
      ['dragging', 'over-logo', 'click-pulse'].forEach(name => {
        node.classList.toggle(name, source.classList.contains(name));
      });
    });
  };
  new MutationObserver(syncState).observe(source, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    target = { x: event.clientX, y: event.clientY };
    echoes.forEach(({ node }) => {
      node.classList.add('visible');
    });
    syncState();
    if (!frame) frame = requestAnimationFrame(step);
  }, { passive: true });

  const hide = () => {
    target = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    echoes.forEach(({ node }) => node.classList.remove('visible'));
  };
  document.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('pointerdown', syncState);
  window.addEventListener('pointerup', syncState);
  source.addEventListener('animationstart', syncState);
  source.addEventListener('animationend', syncState);
  syncState();
})();
