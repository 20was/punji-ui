import { PunjiIcon } from '@punji/ui/punji-icon';

/** Feature rows with the app's outline icons, and the same features as filled tiles. */
export default function Example() {
  const features = [
    { name: 'portfolio', label: 'Portfolio' },
    { name: 'heat-map', label: 'Heat map' },
    { name: 'ipo-results', label: 'IPO results' },
    { name: 'dividend', label: 'Dividends' },
  ] as const;
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ul style={{ display: 'grid', gap: 8, listStyle: 'none', margin: 0, padding: 0 }}>
        {features.map((f) => (
          <li key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PunjiIcon name={f.name} /> {f.label}
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', gap: 10 }}>
        {features.map((f) => (
          <span
            key={f.name}
            style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--pu-color-accent)', color: 'var(--pu-color-on-accent)', ['--pu-color-surface' as string]: 'var(--pu-color-accent)' }}
          >
            <PunjiIcon name={f.name} variant="tile" size={26} label={f.label} />
          </span>
        ))}
      </div>
    </div>
  );
}
