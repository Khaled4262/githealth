/**
 * LogoMark — the round lion logo.
 *
 * The image is generated from assets/logo.jpg by `npm run icons`, which also
 * builds the matching extension and favicon sizes. To reframe it, adjust CROP
 * in scripts/generate-icons.mjs and run that command again.
 *
 * @param {{ size?: number }} props  Width and height in pixels (default 36).
 */
import logoUrl from '../../assets/logo.png';
import './LogoMark.css';

export default function LogoMark({ size = 36 }) {
  return <img className="logo-mark" src={logoUrl} width={size} height={size} alt="" aria-hidden="true" />;
}
