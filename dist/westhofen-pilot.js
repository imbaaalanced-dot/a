/* Westhofen campaign presentation and isolated preview storage. */
(() => {
  'use strict';
  const query = new URLSearchParams(globalThis.location?.search);
  const variant = query.get('westhofen');
  const standalone = globalThis.document?.documentElement?.hasAttribute?.('data-westhofen-preview');
  if (query.get('pixelpunk') === '1' || (variant === 'classic' && !standalone)) return;
  const preview = Boolean(standalone || variant === 'pilot');

  if (preview) {
    // Reloads keep this tab's progress. The regular localStorage is never touched.
    const prefix = 'td2.westhofen.pilot.';
    const memory = new Map();
    let session;
    try {
      session = window.sessionStorage;
      session.setItem(prefix + 'probe', '');
      session.removeItem(prefix + 'probe');
    } catch {
      session = null;
    }
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: key => session ? session.getItem(prefix + key) : memory.get(String(key)) ?? null,
        setItem(key, value) {
          if (session) session.setItem(prefix + key, value);
          else memory.set(String(key), String(value));
        },
        removeItem(key) {
          if (session) session.removeItem(prefix + key);
          else memory.delete(String(key));
        }
      }
    });
  }

  const text = (de, en) => globalThis.TD2_LANGUAGE === 'en' ? en : de;
  const impacts = [];
  let previousState, approachPlan;
  function showState(app, active, state) {
    const current = active ? state : '';
    if (previousState === current) return;
    previousState = current;
    if (current) app?.setAttribute?.('data-westhofen',current);
    else app?.removeAttribute?.('data-westhofen');
    if (state !== 'playing') impacts.length = 0;
  }
  function markImpact(enemy, now, critical) {
    if (impacts.length === 10) impacts.shift();
    impacts.push({ x: enemy.x, y: enemy.y + 3, at: now, color: critical ? '#e9c682' : '#f5ead0' });
  }
  function drawImpacts(ctx, now) {
    while (impacts.length && now - impacts[0].at > .24) impacts.shift();
    if (!impacts.length) return;
    ctx.save();
    ctx.lineWidth = 2;
    for (const impact of impacts) {
      const t = Math.max(0, now - impact.at) / .24;
      ctx.globalAlpha = (1 - t) * .68;
      ctx.strokeStyle = impact.color;
      ctx.beginPath();
      ctx.ellipse(impact.x, impact.y, 13 + 19 * t, 7 + 11 * t, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawRange(ctx, target) {
    if (!target || !Number.isFinite(target.range)) return;
    ctx.save();
    ctx.fillStyle = '#65d5bf17';
    ctx.strokeStyle = '#9ce7d5b9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.range, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  function drawApproaches(ctx, paths, activeGates, visible) {
    ctx.save();
    ctx.fillStyle = '#fff0bdba';
    for (const i of activeGates) {
      const route = paths[i];
      if (!route) continue;
      for (let j = 1; j < route.length - 1; j++) {
        const a = route[j - 1], b = route[j];
        const point = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (!visible(point, 25)) continue;
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        ctx.save();
        ctx.translate(point.x, point.y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, -8);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-8, 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function approaches(wave, read) {
    if (approachPlan?.wave !== wave) approachPlan = { wave, ...read() };
    return approachPlan;
  }
  function reset() {
    impacts.length = 0;
    approachPlan = null;
  }

  globalThis.TD2WesthofenPilot = { preview, text, showState, markImpact, drawImpacts, drawRange, drawApproaches, approaches, reset };
})();
