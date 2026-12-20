// Articulated storybook characters: Pip (sky-blue puppy) and Rosie (crowned pink piglet).
// Drawn procedurally with warm gouache sepia outlines, blinking eyes, wagging tails,
// joyful cheering hops, and cute umbrellas in the rain!

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawUmbrella(ctx, cx, topY, scale, color = '#FFD44D', stripe = '#FF8FA3') {
  ctx.save();
  // Stick
  ctx.strokeStyle = '#6E4B32';
  ctx.lineWidth = Math.max(2, scale * 0.09);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + scale * 0.55, topY + scale * 1.15);
  ctx.lineTo(cx + scale * 0.15, topY - scale * 0.45);
  ctx.stroke();

  // Handle curl
  ctx.beginPath();
  ctx.arc(cx + scale * 0.62, topY + scale * 1.18, scale * 0.1, 0, Math.PI);
  ctx.stroke();

  // Canopy dome
  const ux = cx + scale * 0.05;
  const uy = topY - scale * 0.42;
  const rx = scale * 1.05;
  const ry = scale * 0.55;
  ctx.beginPath();
  ctx.ellipse(ux, uy, rx, ry, -0.1, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(ux + rx * 0.5, uy - ry * 0.16, ux, uy + ry * 0.04);
  ctx.quadraticCurveTo(ux - rx * 0.5, uy - ry * 0.16, ux - rx, uy);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#5E412D';
  ctx.lineWidth = Math.max(1.8, scale * 0.055);
  ctx.stroke();

  // Center stripe
  ctx.beginPath();
  ctx.ellipse(ux, uy, rx * 0.36, ry * 0.96, -0.1, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = stripe;
  ctx.fill();

  // Tip
  ctx.beginPath();
  ctx.arc(ux + scale * 0.05, uy - ry * 0.98, scale * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF5D1';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawPip(ctx, { x, y, scale, t, state = 'idle', facing = 1, nightGlow = 0 }) {
  const isCheering = state === 'cheer';
  const isExcited = state === 'excited';
  const isWalking = state === 'walk';
  const isLifted = state === 'lifted';
  const showUmbrella = state === 'umbrella';

  const bounce = isCheering
    ? Math.abs(Math.sin(t * 7.2)) * scale * 0.42
    : isWalking
    ? Math.abs(Math.sin(t * 9.5)) * scale * 0.18
    : isLifted
    ? scale * 0.25 + Math.sin(t * 8) * scale * 0.06
    : isExcited
    ? Math.abs(Math.sin(t * 5.5)) * scale * 0.16
    : Math.sin(t * 2.4) * scale * 0.03;

  const wag = Math.sin(t * (isCheering || isExcited || isLifted ? 14 : 5)) * (isCheering || isLifted ? 0.55 : 0.25);
  const blink = !isLifted && Math.sin(t * 1.15) > 0.96;
  const armAngle = isCheering || isLifted
    ? -0.95 + Math.sin(t * 11) * 0.24
    : isExcited
    ? -0.55 + Math.sin(t * 8) * 0.15
    : 0.12;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground shadow
  const shadowScale = Math.max(0.65, 1 - bounce / (scale * 1.4));
  ctx.fillStyle = nightGlow > 0.3 ? 'rgba(15, 22, 42, 0.36)' : 'rgba(68, 92, 44, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, scale * 0.68 * shadowScale, scale * 0.17 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bounce);
  ctx.scale(facing, 1);

  const outline = '#3A4A63';
  const lw = Math.max(2, scale * 0.065);
  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Wagging tail
  ctx.save();
  ctx.translate(-scale * 0.45, -scale * 0.62);
  ctx.rotate(-0.55 + wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-scale * 0.45, -scale * 0.22, -scale * 0.38, -scale * 0.55);
  ctx.quadraticCurveTo(-scale * 0.15, -scale * 0.42, -scale * 0.06, -scale * 0.05);
  ctx.closePath();
  ctx.fillStyle = '#5B9FE8';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Legs
  const legStep = isWalking ? Math.sin(t * 9.5) * scale * 0.1 : isLifted ? Math.sin(t * 14) * scale * 0.12 : 0;
  for (const [lx, off] of [[-0.26, legStep], [0.22, -legStep]]) {
    ctx.fillStyle = '#4E8DD6';
    roundedRect(ctx, scale * (lx - 0.14), -scale * 0.42 + off, scale * 0.28, scale * 0.42 - off * 0.4, scale * 0.13);
    ctx.fill();
    ctx.stroke();
  }

  // Body
  const bodyGrad = ctx.createLinearGradient(0, -scale * 1.25, 0, -scale * 0.28);
  bodyGrad.addColorStop(0, '#78B9FA');
  bodyGrad.addColorStop(1, '#4C90DC');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -scale * 0.72, scale * 0.56, scale * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly patch
  ctx.fillStyle = '#CBE7FF';
  ctx.beginPath();
  ctx.ellipse(scale * 0.04, -scale * 0.65, scale * 0.33, scale * 0.29, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left & Right Arms
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * scale * 0.48, -scale * 0.9);
    ctx.rotate(side * (armAngle - 0.35));
    ctx.fillStyle = '#6AAEF5';
    roundedRect(ctx, side > 0 ? -scale * 0.08 : -scale * 0.34, -scale * 0.12, scale * 0.42, scale * 0.24, scale * 0.12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head
  const headY = -scale * 1.48;
  const headTilt = isCheering ? Math.sin(t * 7.2) * 0.06 : Math.sin(t * 1.7) * 0.03;
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(headTilt);

  // Floppy ears
  for (const side of [-1, 1]) {
    const earFlop = Math.sin(t * (isCheering ? 9 : 2.8) + side) * 0.12;
    ctx.save();
    ctx.translate(side * scale * 0.48, -scale * 0.22);
    ctx.rotate(side * (0.48 + earFlop));
    ctx.fillStyle = '#3E7EC9';
    ctx.beginPath();
    ctx.ellipse(side * scale * 0.12, scale * 0.3, scale * 0.24, scale * 0.46, side * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head shape
  const headGrad = ctx.createRadialGradient(-scale * 0.15, -scale * 0.2, scale * 0.1, 0, 0, scale * 0.72);
  headGrad.addColorStop(0, '#9AD0FF');
  headGrad.addColorStop(1, '#5599E6');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, scale * 0.62, scale * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout patch
  ctx.fillStyle = '#DDF0FF';
  ctx.beginPath();
  ctx.ellipse(0, scale * 0.16, scale * 0.36, scale * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 148, 174, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-scale * 0.36, scale * 0.12, scale * 0.12, scale * 0.08, 0, 0, Math.PI * 2);
  ctx.ellipse(scale * 0.36, scale * 0.12, scale * 0.12, scale * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  for (const side of [-1, 1]) {
    const ex = side * scale * 0.24;
    const ey = -scale * 0.08;
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(ex - scale * 0.08, ey);
      ctx.quadraticCurveTo(ex, ey - scale * 0.06, ex + scale * 0.08, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#253245';
      ctx.beginPath();
      ctx.ellipse(ex, ey, scale * 0.085, scale * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - scale * 0.025, ey - scale * 0.035, scale * 0.033, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cute button nose
  ctx.fillStyle = '#29374C';
  ctx.beginPath();
  ctx.ellipse(0, scale * 0.06, scale * 0.11, scale * 0.075, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(-scale * 0.03, scale * 0.035, scale * 0.025, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  if (isCheering || isExcited || isLifted) {
    ctx.fillStyle = '#E86A82';
    ctx.beginPath();
    ctx.arc(0, scale * 0.18, scale * 0.14, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-scale * 0.14, scale * 0.2);
    ctx.quadraticCurveTo(0, scale * 0.3, scale * 0.14, scale * 0.2);
    ctx.stroke();
  }

  ctx.restore();

  if (showUmbrella) {
    drawUmbrella(ctx, scale * 0.04, -scale * 2.15, scale, '#FFD44D', '#69B8FF');
  }

  ctx.restore();
}

export function drawRosie(ctx, { x, y, scale, t, state = 'idle', facing = -1, nightGlow = 0 }) {
  const isCheering = state === 'cheer';
  const isExcited = state === 'excited';
  const isWalking = state === 'walk';
  const isLifted = state === 'lifted';
  const showUmbrella = state === 'umbrella';

  const bounce = isCheering
    ? Math.abs(Math.sin(t * 7.8 + 0.8)) * scale * 0.44
    : isWalking
    ? Math.abs(Math.sin(t * 9.5 + 0.6)) * scale * 0.18
    : isLifted
    ? scale * 0.25 + Math.sin(t * 8 + 0.5) * scale * 0.06
    : isExcited
    ? Math.abs(Math.sin(t * 5.8 + 0.5)) * scale * 0.16
    : Math.sin(t * 2.2 + 1.3) * scale * 0.03;

  const blink = !isLifted && Math.sin(t * 0.98 + 1.8) > 0.96;
  const armAngle = isCheering || isLifted
    ? -1.0 + Math.sin(t * 11 + 0.5) * 0.24
    : isExcited
    ? -0.5 + Math.sin(t * 8) * 0.15
    : 0.14;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  const shadowScale = Math.max(0.65, 1 - bounce / (scale * 1.4));
  ctx.fillStyle = nightGlow > 0.3 ? 'rgba(15, 22, 42, 0.36)' : 'rgba(68, 92, 44, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, scale * 0.66 * shadowScale, scale * 0.17 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bounce);
  ctx.scale(facing, 1);

  const outline = '#7A3E4C';
  const lw = Math.max(2, scale * 0.065);
  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Curly tail
  ctx.save();
  ctx.translate(-scale * 0.48, -scale * 0.58);
  ctx.rotate(Math.sin(t * 6) * 0.18);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-scale * 0.32, -scale * 0.05, -scale * 0.34, -scale * 0.32, -scale * 0.16, -scale * 0.28);
  ctx.bezierCurveTo(-scale * 0.05, -scale * 0.24, -scale * 0.22, -scale * 0.42, -scale * 0.34, -scale * 0.38);
  ctx.strokeStyle = '#E5809A';
  ctx.lineWidth = Math.max(2.5, scale * 0.085);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;

  // Legs
  const legStep = isWalking ? Math.sin(t * 9.5 + 0.6) * scale * 0.1 : isLifted ? Math.sin(t * 14 + 0.8) * scale * 0.12 : 0;
  for (const [lx, off] of [[-0.25, legStep], [0.21, -legStep]]) {
    ctx.fillStyle = '#F29EB2';
    roundedRect(ctx, scale * (lx - 0.13), -scale * 0.4 + off, scale * 0.26, scale * 0.4 - off * 0.4, scale * 0.12);
    ctx.fill();
    ctx.stroke();
  }

  // Body (rosy dress/tummy)
  const bodyGrad = ctx.createLinearGradient(0, -scale * 1.25, 0, -scale * 0.25);
  bodyGrad.addColorStop(0, '#FFD0DC');
  bodyGrad.addColorStop(1, '#F59BB1');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -scale * 0.7, scale * 0.56, scale * 0.47, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tummy highlight
  ctx.fillStyle = '#FFE4EB';
  ctx.beginPath();
  ctx.ellipse(0, -scale * 0.64, scale * 0.32, scale * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * scale * 0.48, -scale * 0.88);
    ctx.rotate(side * (armAngle - 0.35));
    ctx.fillStyle = '#F9B3C4';
    roundedRect(ctx, side > 0 ? -scale * 0.08 : -scale * 0.34, -scale * 0.11, scale * 0.42, scale * 0.22, scale * 0.11);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head
  const headY = -scale * 1.44;
  const headTilt = isCheering ? -Math.sin(t * 7.8) * 0.06 : Math.sin(t * 1.9 + 1) * 0.03;
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(headTilt);

  // Perky pig ears
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * scale * 0.4, -scale * 0.38);
    ctx.rotate(side * 0.32);
    ctx.fillStyle = '#F7AABF';
    ctx.beginPath();
    ctx.moveTo(-scale * 0.18, scale * 0.16);
    ctx.quadraticCurveTo(0, -scale * 0.34, scale * 0.18, scale * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFDAE4';
    ctx.beginPath();
    ctx.moveTo(-scale * 0.09, scale * 0.1);
    ctx.quadraticCurveTo(0, -scale * 0.18, scale * 0.09, scale * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Head circle
  const headGrad = ctx.createRadialGradient(-scale * 0.15, -scale * 0.18, scale * 0.1, 0, 0, scale * 0.72);
  headGrad.addColorStop(0, '#FFE0E8');
  headGrad.addColorStop(1, '#F6A5B9');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, scale * 0.62, scale * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden paper crown!
  ctx.save();
  ctx.translate(scale * 0.06, -scale * 0.48);
  ctx.rotate(0.08);
  const cGrad = ctx.createLinearGradient(0, -scale * 0.4, 0, scale * 0.1);
  cGrad.addColorStop(0, '#FFF09B');
  cGrad.addColorStop(1, '#F5B526');
  ctx.fillStyle = cGrad;
  ctx.strokeStyle = '#9E680A';
  ctx.lineWidth = Math.max(1.8, scale * 0.055);
  ctx.beginPath();
  ctx.moveTo(-scale * 0.28, scale * 0.06);
  ctx.lineTo(-scale * 0.34, -scale * 0.32);
  ctx.lineTo(-scale * 0.12, -scale * 0.12);
  ctx.lineTo(0, -scale * 0.44);
  ctx.lineTo(scale * 0.12, -scale * 0.12);
  ctx.lineTo(scale * 0.34, -scale * 0.32);
  ctx.lineTo(scale * 0.28, scale * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;

  // Rosy cheeks
  ctx.fillStyle = 'rgba(240, 108, 146, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-scale * 0.38, scale * 0.12, scale * 0.13, scale * 0.085, 0, 0, Math.PI * 2);
  ctx.ellipse(scale * 0.38, scale * 0.12, scale * 0.13, scale * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  for (const side of [-1, 1]) {
    const ex = side * scale * 0.24;
    const ey = -scale * 0.12;
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(ex - scale * 0.08, ey);
      ctx.quadraticCurveTo(ex, ey - scale * 0.06, ex + scale * 0.08, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#38252B';
      ctx.beginPath();
      ctx.ellipse(ex, ey, scale * 0.085, scale * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - scale * 0.025, ey - scale * 0.035, scale * 0.033, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cute oval pig snout
  ctx.fillStyle = '#FFCCD9';
  ctx.beginPath();
  ctx.ellipse(0, scale * 0.09, scale * 0.22, scale * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7A3E4C';
  ctx.beginPath();
  ctx.ellipse(-scale * 0.075, scale * 0.09, scale * 0.032, scale * 0.045, 0, 0, Math.PI * 2);
  ctx.ellipse(scale * 0.075, scale * 0.09, scale * 0.032, scale * 0.045, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy smile
  if (isCheering || isExcited || isLifted) {
    ctx.fillStyle = '#DF5B7B';
    ctx.beginPath();
    ctx.arc(0, scale * 0.26, scale * 0.11, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-scale * 0.12, scale * 0.29);
    ctx.quadraticCurveTo(0, scale * 0.37, scale * 0.12, scale * 0.29);
    ctx.stroke();
  }

  ctx.restore();

  if (showUmbrella) {
    drawUmbrella(ctx, scale * 0.04, -scale * 2.25, scale, '#FF8FA3', '#FFF0A0');
  }

  ctx.restore();
}
