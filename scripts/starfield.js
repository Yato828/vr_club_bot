const canvas = document.querySelector("#starfield");
const context = canvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let stars = [];
let width = 0;
let height = 0;
let animationFrame = 0;

function resizeStarfield() {
  if (!canvas || !context) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(170, Math.floor((width * height) / 9000));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 0.8 + 0.2,
    size: Math.random() * 1.8 + 0.4,
    color: Math.random() > 0.68 ? "rgba(44, 246, 255, " : "rgba(255, 255, 255, ",
  }));
}

function drawStarfield() {
  if (!context) return;

  context.clearRect(0, 0, width, height);

  for (const star of stars) {
    star.y += star.z * 0.34;
    star.x += star.z * 0.08;

    if (star.y > height + 8) {
      star.y = -8;
      star.x = Math.random() * width;
    }

    if (star.x > width + 8) {
      star.x = -8;
    }

    const alpha = 0.2 + star.z * 0.55;
    context.beginPath();
    context.fillStyle = `${star.color}${alpha})`;
    context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    context.fill();
  }

  if (!reducedMotion.matches) {
    animationFrame = requestAnimationFrame(drawStarfield);
  }
}

function startStarfield() {
  cancelAnimationFrame(animationFrame);
  resizeStarfield();
  drawStarfield();
}

window.addEventListener("resize", resizeStarfield);
reducedMotion.addEventListener("change", startStarfield);
startStarfield();
