(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const source = document.getElementById('cursor-mark');
  if (!source) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('cursor-ribbon');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  svg.appendChild(path);
  document.body.appendChild(svg);

  const points = Array.from({ length: 6 }, () => ({ x: 0, y: 0 }));
  let headX = null;
  let headY = null;
  let active = false;
  let frame = 0;
  let hovering = false;
  let previousTime = 0;

  const curveForward = values => {
    let d = `M ${values[0].x} ${values[0].y}`;
    for (let i = 1; i < values.length - 1; i++) {
      const midX = (values[i].x + values[i + 1].x) / 2;
      const midY = (values[i].y + values[i + 1].y) / 2;
      d += ` Q ${values[i].x} ${values[i].y} ${midX} ${midY}`;
    }
    const last = values[values.length - 1];
    d += ` L ${last.x} ${last.y}`;
    return d;
  };

  const curveBackward = values => {
    let d = ` L ${values[values.length - 1].x} ${values[values.length - 1].y}`;
    for (let i = values.length - 2; i > 0; i--) {
      const midX = (values[i].x + values[i - 1].x) / 2;
      const midY = (values[i].y + values[i - 1].y) / 2;
      d += ` Q ${values[i].x} ${values[i].y} ${midX} ${midY}`;
    }
    d += ` L ${values[0].x} ${values[0].y}`;
    return d;
  };

  const animate = time => {
    if (headX === null) return;
    const steps = previousTime ? Math.min(6, Math.max(0, (time - previousTime) / (1000 / 60))) : 1;
    previousTime = time;
    const easing = 1 - Math.pow(1 - .5, Math.min(1, steps));
    let targetX = headX;
    let targetY = headY;
    let moved = false;

    points.forEach(point => {
      point.x += (targetX - point.x) * easing;
      point.y += (targetY - point.y) * easing;
      if (Math.hypot(targetX - point.x, targetY - point.y) > .1) moved = true;
      targetX = point.x;
      targetY = point.y;
    });

    const tailDistance = Math.hypot(headX - points[0].x, headY - points[0].y);
    if (tailDistance < .5 || !active) {
      path.setAttribute('d', '');
      svg.style.visibility = 'hidden';
      frame = 0;
      previousTime = 0;
      return;
    }

    svg.style.visibility = 'visible';
    const width = hovering ? 7.5 : 5;
    const left = [{ x: headX, y: headY }, ...points];
    const top = [];
    const bottom = [];

    left.forEach((point, index) => {
      const previous = left[Math.max(0, index - 1)];
      const next = left[Math.min(left.length - 1, index + 1)];
      const dx = next.x - previous.x;
      const dy = next.y - previous.y;
      const length = Math.hypot(dx, dy) || 1;
      const offset = width * Math.pow(1 - index / (left.length - 1), 1.35);
      top.push({ x: point.x - dy / length * offset, y: point.y + dx / length * offset });
      bottom.push({ x: point.x + dy / length * offset, y: point.y - dx / length * offset });
    });

    path.setAttribute('d', `${curveForward(top)} ${curveBackward(bottom)} Z`);
    if (moved && active) frame = requestAnimationFrame(animate);
    else frame = 0;
  };

  const ensureFrame = () => {
    if (!frame) frame = requestAnimationFrame(animate);
  };

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    active = true;
    headX = event.clientX;
    headY = event.clientY;
    if (points.every(point => point.x === 0 && point.y === 0)) points.forEach(point => { point.x = headX; point.y = headY; });
    hovering = !!event.target.closest('a, button, [role="button"], input[type="button"], input[type="submit"], label, summary');
    ensureFrame();
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    active = false;
    svg.style.visibility = 'hidden';
  });
  window.addEventListener('blur', () => {
    active = false;
    svg.style.visibility = 'hidden';
  });
})();
