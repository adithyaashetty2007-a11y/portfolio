import { useEffect, useState } from 'react';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [ringPos, setRingPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let rx = -100;
    let ry = -100;
    let rafId;

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setPos({ x: targetX, y: targetY });
      const interactive = e.target.closest('a, button, [role="tab"], .project-card');
      setHovering(Boolean(interactive));
    };
    const onDown = () => setClicking(true);
    const onUp = () => setClicking(false);

    const tick = () => {
      rx += (targetX - rx) * 0.16;
      ry += (targetY - ry) * 0.16;
      setRingPos({ x: rx, y: ry });
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        className="c-dot"
        style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
        aria-hidden="true"
      />
      <div
        className={`c-ring ${hovering ? 'hov' : ''} ${clicking ? 'clk' : ''}`}
        style={{ left: `${ringPos.x}px`, top: `${ringPos.y}px` }}
        aria-hidden="true"
      />
    </>
  );
}
