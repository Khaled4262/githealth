/**
 * Cube — a widget shaped like a cube with two faces. Double-click (or
 * double-tap) turns it side to side to the other face, and back again.
 * Keyboard users get a "Turn" button that appears only when it has focus.
 *
 * Used by the streak widget (longest streak ↔ its dates) and the PR widget
 * (bench press ↔ deadlift).
 *
 * @param {Object} props
 * @param {[React.ReactElement, React.ReactElement]} props.faces  Front and side face.
 *   Each face gets `aria-hidden` while it's turned away.
 * @param {[string, string]} props.labels  A name for each face, for the turn button.
 * @param {string} [props.className]
 */
import { cloneElement, useState } from 'react';
import { RotateIcon } from '../Icons/Icons.jsx';
import './Cube.css';

export default function Cube({ faces, labels, className = '' }) {
  const [faceIndex, setFaceIndex] = useState(0);
  const turn = () => setFaceIndex((index) => (index + 1) % faces.length);
  const nextLabel = labels[(faceIndex + 1) % faces.length];

  return (
    <div className={`cube ${className}`.trim()} onDoubleClick={turn} title="Double-click to turn">
      <div className={`cube__body cube__body--face-${faceIndex}`}>
        {faces.map((face, index) =>
          cloneElement(face, {
            key: index,
            className: `${face.props.className ?? ''} cube__face cube__face--${index}`.trim(),
            'aria-hidden': index !== faceIndex,
          }),
        )}
      </div>
      <button
        type="button"
        className="icon-button cube__turn"
        onClick={turn}
        aria-label={`Turn to ${nextLabel}`}
      >
        <RotateIcon width={18} height={18} />
      </button>
    </div>
  );
}
