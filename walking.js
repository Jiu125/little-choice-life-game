// These waypoints follow the four branches in four-paths.png.
const walkingRoutes = [
  [[48, 70], [34, 59], [15, 49], [3, 41], [4, 36], [10, 34]],
  [[48, 70], [43, 58], [38, 47], [31, 38], [30, 33], [34, 28]],
  [[48, 70], [53, 58], [59, 47], [68, 37], [69, 33], [66, 28]],
  [[48, 70], [63, 59], [81, 51], [93, 44], [95, 40], [92, 35]]
];
let currentWalk = null;
const actor = document.getElementById('person');
const spriteImage = new Image();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
spriteImage.src = 'assets/student-walk.png';
spriteImage.onload = () => {
  // Six equally sized cells, drawn at a 140px cell height.
  actor.style.setProperty('--sprite-width', `${140 * spriteImage.naturalWidth / 6 / spriteImage.naturalHeight}px`);
};
function stopWalking() {
  if (currentWalk) currentWalk.cancel();
  currentWalk = null;
  actor.classList.remove('walking');
}
function resetActor(gradeIndex) {
  stopWalking();
  actor.style.left = '46%';
  actor.style.top = '94%';
  actor.style.transform = `translate(-50%, -100%) scale(${0.8 + gradeIndex * 0.022})`;
  document.querySelectorAll('.route-marker').forEach(marker => marker.classList.remove('selected-route'));
}
function curveCoordinate(a, b, c, d, t) {
  // Catmull–Rom interpolation rounds bends while passing through every waypoint.
  return 0.5 * (2 * b + (c - a) * t
    + (2 * a - 5 * b + 4 * c - d) * t * t
    + (-a + 3 * b - 3 * c + d) * t * t * t);
}
async function walkToChoice(choiceIndex, gradeIndex) {
  stopWalking();
  const points = [[46, 94], [47, 82], ...walkingRoutes[choiceIndex]];
  const ageScale = 0.8 + gradeIndex * 0.022;
  const bounds = document.getElementById('game').getBoundingClientRect();
  const samples = [];
  let distance = 0;
  for (let segment = 0; segment < points.length - 1; segment++) {
    const a = points[Math.max(0, segment - 1)];
    const b = points[segment];
    const c = points[segment + 1];
    const d = points[Math.min(points.length - 1, segment + 2)];
    for (let step = segment === 0 ? 0 : 1; step <= 12; step++) {
      const t = step / 12;
      const x = curveCoordinate(a[0], b[0], c[0], d[0], t);
      const y = curveCoordinate(a[1], b[1], c[1], d[1], t);
      const previous = samples[samples.length - 1];
      if (previous) distance += Math.hypot((x - previous.x) * bounds.width / 100, (y - previous.y) * bounds.height / 100);
      samples.push({x, y, distance});
    }
  }
  const frames = samples.map(point => ({
    offset: point.distance / distance,
    left: `${point.x}%`,
    top: `${point.y}%`,
    transform: `translate(-50%, -100%) scale(${ageScale * (0.54 + (point.y - 28) / 66 * 0.46)})`
  }));
  document.querySelector(`[data-route="${choiceIndex}"]`).classList.add('selected-route');
  actor.classList.add('walking');
  const animation = actor.animate(frames, {
    duration: reducedMotion.matches ? 180 : Math.min(4200, Math.max(2600, distance / 140 * 1000)),
    easing: 'linear',
    fill: 'forwards'
  });
  currentWalk = animation;
  try {
    await animation.finished;
    actor.classList.remove('walking');
    return true;
  } catch {
    return false;
  }
}
