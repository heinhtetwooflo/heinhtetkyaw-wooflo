(() => {
  const icon = document.querySelector('link[rel~="icon"]');
  if (!icon) return;

  const frameCount = 16;
  const frames = Array.from({ length: frameCount }, (_, index) =>
    `/favicon%20spin/frame_${String(index + 1).padStart(4, '0')}.png`
  );
  const images = frames.map((src) => {
    const image = new Image();
    image.src = src;
    return image;
  });
  let frameIndex = 0;

  const showNextFrame = () => {
    icon.type = 'image/png';
    icon.href = images[frameIndex].src;
    frameIndex = (frameIndex + 1) % frames.length;
  };

  showNextFrame();
  window.setInterval(showNextFrame, 100);
})();
