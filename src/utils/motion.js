/**
 * True when the user has asked the system for less motion. Read at the moment
 * it's needed, so changing the setting takes effect without a reload.
 */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
