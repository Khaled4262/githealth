/**
 * LionCard — the square lion photo panel.
 *
 * Uses the same photo as the logo (assets/logo.jpg). `npm run icons` writes the
 * big version to src/assets/lion.jpg, so replacing the photo updates the logo
 * and this panel together.
 *
 * @param {{ className?: string }} props  Extra class, used by the layout that places it.
 */
import lionUrl from '../../assets/lion.jpg';
import './LionCard.css';

export default function LionCard({ className = '' }) {
  return (
    <section className={`lion-card ${className}`.trim()}>
      <img className="lion-card__image" src={lionUrl} alt="" aria-hidden="true" />
    </section>
  );
}
