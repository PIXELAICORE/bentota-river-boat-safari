/** Theme tokens — eco-safari luxury palette.
 *  All components must reference these — never hard-code raw hex values.
 *  Update here to re-theme the whole site.
 */
export const THEME = {
  colors: {
    emerald: '#064E3B',   // Deep Mangrove Emerald (headers, primary CTAs)
    teal: '#0F766E',      // River Teal (accents, links, secondary CTAs)
    gold: '#D97706',      // Warm Sunset Gold (highlights, badges, prices)
    ivory: '#FAF9F6',     // Warm Ivory background
    white: '#FFFFFF',     // Crisp white cards
    slate: '#111D19',     // Near-black text
    muted: '#4B5D56',     // Secondary text
    subtle: '#8A9A93',    // Placeholder / hint text
    border: '#DCE4E0',    // Soft card borders
    lightBg: '#EFF3F1',   // Alternate section backgrounds
    success: '#ECFDF5',   // Emerald status alerts
    danger: '#A62828',    // Error / validation
  },
  radius: {
    card: '1rem',          // rounded-2xl
    input: '0.5rem',       // rounded-lg
    pill: '9999px',        // rounded-full
  },
  shadow: {
    card: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
    elevated: '0 4px 24px rgba(0,0,0,0.10)',
  },
} as const;

export type Theme = typeof THEME;
