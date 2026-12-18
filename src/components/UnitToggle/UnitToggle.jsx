/**
 * UnitToggle — a kg/lb switch that feels physical.
 *
 * - Click, Enter or Space flips it.
 * - Drag the thumb: it follows the pointer with some resistance, and only
 *   switches once dragged past the middle (the drag threshold), then snaps.
 *   A tiny drag counts as a click.
 *
 * @param {{ value: 'kg' | 'lb', onChange: (unit: 'kg' | 'lb') => void, label: string }} props
 */
import { useRef, useState } from 'react';
import './UnitToggle.css';

const TRAVEL = 40; // px the thumb moves between the two sides
const RESISTANCE = 0.75; // thumb moves this fraction of the pointer's movement
const CLICK_SLOP = 4; // px of movement still treated as a click

export default function UnitToggle({ value, onChange, label }) {
  const isLb = value === 'lb';
  const dragRef = useRef(null); // { startX, moved }
  const [dragOffset, setDragOffset] = useState(null); // px from the left side while dragging

  const base = isLb ? TRAVEL : 0;

  function handlePointerDown(event) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, moved: false };
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > CLICK_SLOP) drag.moved = true;
    if (drag.moved) setDragOffset(Math.min(TRAVEL, Math.max(0, base + delta * RESISTANCE)));
  }

  function handlePointerUp() {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;

    if (!drag.moved) {
      onChange(isLb ? 'kg' : 'lb');
    } else if (dragOffset !== null) {
      const next = dragOffset > TRAVEL / 2 ? 'lb' : 'kg';
      if (next !== value) onChange(next);
    }
    setDragOffset(null);
  }

  function handleClick(event) {
    // Pointer clicks are handled on pointer up; this covers keyboard and assistive tech.
    if (event.detail === 0) onChange(isLb ? 'kg' : 'lb');
  }

  const thumbX = dragOffset ?? base;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLb}
      aria-label={`${label}: ${isLb ? 'pounds' : 'kilograms'}`}
      className={`unit-toggle${dragOffset !== null ? ' unit-toggle--dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragRef.current = null;
        setDragOffset(null);
      }}
      onClick={handleClick}
    >
      <span className={`unit-toggle__label${!isLb ? ' unit-toggle__label--on' : ''}`} aria-hidden="true">
        kg
      </span>
      <span className={`unit-toggle__label${isLb ? ' unit-toggle__label--on' : ''}`} aria-hidden="true">
        lb
      </span>
      <span
        className="unit-toggle__thumb"
        style={{ transform: `translateX(${thumbX}px)` }}
        aria-hidden="true"
      />
    </button>
  );
}
