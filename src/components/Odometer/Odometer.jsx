/**
 * Odometer — a number whose digits roll into place when it changes.
 *
 * Each digit is a vertical strip of 0–9 shifted up by its value. Screen
 * readers get the plain number; the strips are decorative.
 *
 * @param {{ value: number, className?: string }} props
 */
import { useEffect, useRef } from 'react';
import './Odometer.css';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function Odometer({ value, className = '' }) {
  const text = String(value);

  // Roll the digits in whenever they come into view on a visible tab.
  const digits = useRef(null);
  useEffect(() => {
    const element = digits.current;
    let onScreen = false;
    const update = () => element.classList.toggle('odometer__digits--visible', onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return (
    <span className={`odometer ${className}`.trim()}>
      <span className="visually-hidden">{text}</span>
      <span ref={digits} className="odometer__digits" aria-hidden="true">
        {[...text].map((char, index) =>
          /\d/.test(char) ? (
            // Keyed from the right so the ones digit keeps its strip when the number grows.
            <span key={text.length - index} className="odometer__window">
              <span className="odometer__strip" style={{ '--digit': Number(char) }}>
                {DIGITS.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={`c${text.length - index}`}>{char}</span>
          ),
        )}
      </span>
    </span>
  );
}
