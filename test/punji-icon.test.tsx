import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PUNJI_ICONS, PunjiIcon, type PunjiIconName } from '../src/punji-icon/PunjiIcon.tsx';
import { seriousViolations } from './axe.ts';

describe('PunjiIcon', () => {
  it('draws the outline glyph by default, decorative, with a test id and an extra class', () => {
    render(<PunjiIcon name="portfolio" testId="x" className="extra" />);
    const svg = screen.getByTestId('x');
    expect(svg.getAttribute('class')).toBe('pu-punji-icon extra');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelectorAll('path')).toHaveLength(PUNJI_ICONS.portfolio.o.length);
  });

  it('draws the tile glyph, with knockouts in the surface colour class', () => {
    render(<PunjiIcon name="card" variant="tile" testId="t" />);
    const svg = screen.getByTestId('t');
    expect(svg.querySelectorAll('path')).toHaveLength(PUNJI_ICONS.card.t.length);
    expect(svg.querySelectorAll('.pu-punji-icon-k').length).toBeGreaterThan(0);
  });

  it('takes a size and, with a label, becomes a named image', () => {
    render(<PunjiIcon name="heat-map" size={32} label="Heat map" />);
    const svg = screen.getByRole('img', { name: 'Heat map' });
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
  });

  it('every icon has an outline and a tile glyph with clean path data', () => {
    type Glyph = readonly { readonly d: string }[];
    const bad = (Object.entries(PUNJI_ICONS) as [PunjiIconName, { o: Glyph; t: Glyph }][])
      .filter(([, { o, t }]) => o.length === 0 || t.length === 0 || [...o, ...t].some((el) => !/^M[\d.\s,a-zA-Z-]+$/.test(el.d)))
      .map(([name]) => name);
    expect(bad).toEqual([]);
  });

  it('has no serious axe violations', async () => {
    const { container } = render(
      <p>
        <PunjiIcon name="portfolio" /> Portfolio <PunjiIcon name="alerts" label="Alerts" />
      </p>,
    );
    expect(await seriousViolations(container)).toEqual([]);
  });
});
