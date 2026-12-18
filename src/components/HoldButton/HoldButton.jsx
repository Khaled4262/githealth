/**
 * HoldButton — press and hold (~0.8s) to confirm, for actions like downloads
 * and deletes. A fill sweeps across the button while held; letting go early
 * cancels. Keyboard and assistive tech confirm with a normal click (see useHold).
 *
 * @param {Object} props
 * @param {() => void} props.onConfirm
 * @param {string} [props.className]
 * @param {number} [props.holdMs=800]
 * @param {React.ReactNode} props.children
 */
import { useHold } from '../../hooks/useHold.js';
import './HoldButton.css';

export default function HoldButton({ onConfirm, className = '', holdMs = 800, children }) {
  const { isHolding, handlers, style } = useHold(onConfirm, holdMs);

  return (
    <button
      type="button"
      className={`button hold-button${isHolding ? ' hold-button--holding' : ''} ${className}`.trim()}
      style={style}
      {...handlers}
    >
      <span className="hold-button__fill" aria-hidden="true" />
      <span className="hold-button__content">{children}</span>
    </button>
  );
}
