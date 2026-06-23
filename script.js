// Scroll-reveal animation
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// Cursor: faded black trailing line that follows the mouse
const canvas = document.querySelector(".cursor-trail");
if (canvas && window.matchMedia("(hover: hover)").matches) {
  const ctx = canvas.getContext("2d");
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const points = [];      // recent mouse positions, newest last
  const MAX_LIFE = 1;     // life starts at 1
  const DECAY = 0.045;    // how fast each point fades
  const MAX_WIDTH = 10;   // thickest part of the trail (at the cursor)

  document.addEventListener("mousemove", (e) => {
    points.push({ x: e.clientX, y: e.clientY, life: MAX_LIFE });
    if (points.length > 60) points.shift();
  });

  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // age points and drop dead ones
    for (let i = points.length - 1; i >= 0; i--) {
      points[i].life -= DECAY;
      if (points[i].life <= 0) points.splice(i, 1);
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const t = p1.life;                 // 0..1, newer = closer to 1
      ctx.strokeStyle = `rgba(15, 15, 20, ${t * 0.8})`;
      ctx.lineWidth = MAX_WIDTH * t;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      // smooth with a midpoint quadratic curve
      const mx = (p0.x + p1.x) / 2;
      const my = (p0.y + p1.y) / 2;
      ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }
  draw();
}

// Email copy button (popover itself shows on hover via CSS)
const emailCopy = document.getElementById("email-copy");
const EMAIL = "amandihora4456@gmail.com";
if (emailCopy) {
  emailCopy.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const done = () => {
      emailCopy.textContent = "Copied!";
      setTimeout(() => { emailCopy.textContent = "Copy"; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done).catch(fallback);
    } else {
      fallback();
    }
    function fallback() {
      const t = document.createElement("textarea");
      t.value = EMAIL;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); } catch (_) {}
      document.body.removeChild(t);
      done();
    }
  });
}
