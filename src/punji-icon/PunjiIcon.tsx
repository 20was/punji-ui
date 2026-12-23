/**
 * PunjiIcon (design.punji.app/components/punji-icon): the icon the Punji app draws for a feature (Portfolio, Heat map,
 * IPO results, a money category), from the app's own data (punjiIcons.ts, copied from punji-app), so a page here and
 * the app show the same icon for one feature. `outline` is the line glyph for lists and rows; `tile` is the filled
 * glyph for a coloured tile, drawn at 60% of the tile. For a UI control (close, chevron, search) use `@punji/ui/icons`.
 *
 * Knockouts and covers (modes k and b) draw in the surface the icon sits on: `--pu-color-surface`, by default
 * the card surface. A tile sets it to its own colour on the tile.
 */
import type { CSSProperties } from 'react';
import type { IconSize } from '../icons/Icons.js';
import { PUNJI_ICONS, PUNJI_ICON_META, type PunjiIconElement, type PunjiIconName } from './punjiIcons.js';

export type { PunjiIconName } from './punjiIcons.js';
export { PUNJI_ICONS, PUNJI_ICON_META } from './punjiIcons.js';

export interface PunjiIconProps {
  /** The feature's key, as the app's feature catalog names it (`portfolio`, `heat-map`, `ipo-results`). */
  name: PunjiIconName;
  /** `outline` (default) for a row or list; `tile` for the filled glyph inside a coloured tile. */
  variant?: 'outline' | 'tile';
  /** `sm` 16, `md` 20 (default), `lg` 24 px, as in Icons. A number is a px side, for a glyph inside a tile (60% of it). */
  size?: IconSize | number;
  /** The icon's accessible name. Without it the icon is decorative (`aria-hidden`), as beside a label. */
  label?: string;
  /** Sets `data-testid` on the svg. */
  testId?: string;
  /** Extra class names on the svg. */
  className?: string;
  /** Inline style on the svg, for a one-off colour or margin. */
  style?: CSSProperties;
}

function Part({ d, m }: PunjiIconElement) {
  if (m === 'f') return <path d={d} fill="currentColor" />;
  if (m === 'F') return <path d={d} fill="currentColor" stroke="none" />;
  if (m === 'k') return <path d={d} className="pu-punji-icon-k" />;
  if (m === 'b') return <path d={d} className="pu-punji-icon-b" />;
  if (m === 'x') return <path d={d} strokeWidth={PUNJI_ICON_META.strokeWide} />;
  return <path d={d} />;
}

const PX: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

/**
 * Draws one Punji feature icon, outline or tile.
 * @stability beta
 */
export function PunjiIcon({ name, variant = 'outline', size = 'md', label, testId, className, style }: PunjiIconProps) {
  const px = typeof size === 'number' ? size : PX[size];
  const icon = PUNJI_ICONS[name];
  const parts = variant === 'tile' ? icon.t : icon.o;
  return (
    <svg
      className={`pu-punji-icon${className ? ` ${className}` : ''}`}
      width={px}
      height={px}
      viewBox={PUNJI_ICON_META.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={PUNJI_ICON_META.stroke}
      strokeLinecap={PUNJI_ICON_META.linecap}
      strokeLinejoin={PUNJI_ICON_META.linejoin}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-testid={testId}
      style={style}
    >
      {parts.map((p, i) => (
        <Part key={i} {...p} />
      ))}
    </svg>
  );
}
