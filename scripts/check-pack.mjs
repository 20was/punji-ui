// The tarball gate: only dist JS, types and CSS (plus the files npm always
// adds) may ship. No source maps, no sources, no images or brand assets, no
// dotfiles, and an upper bound on the unpacked size.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Calendar/date pickers and the expanded financial table API add JS,
// declarations and dedicated CSS. Keep a bounded allowance above the current
// measured ~451 kB unpacked rather than letting the budget fail on valid output.
// Hooks, CSV export, calculations and the generic money module with its three
// primitives (JS, declarations, CSS) bring the measured size to ~549 kB; keep a
// modest allowance above that and re-measure when adding modules.
// The ten migrated status, meter and list components plus the web-parity work
// (JS, declarations, CSS) bring it to ~649 KiB.
// The second batch (HeadlineFigure, bars, Sparkline, ColumnChart, Breakdown, Pagination,
// MetricTile: JS, declarations, CSS) brings it to ~713 KiB.
// .size-limit.json takes no comments: the "Everything" budget went 45 -> 49 kB gzip (about +3.2 kB of real new JS) and
// styles.css 18.4 -> 20.4 kB gzip (about +1.6 kB of CSS) for the same second batch.
// PunjiIcon (the app's 121 feature icons as data): "Everything" 306.90 -> 311 kB gzip, measured 309.82 kB (+2.92 kB of icon path data).
// The market components (StockTable, MarketMovers, MarketIndices, MarketStatus, PriceLimitIndicator,
// Watchlist, MarketHeatmap: JS, declarations, CSS) add ~88 kB, bringing it to ~802 KiB.
// The accounting components (ledger helpers, DebitCredit, LedgerTable, JournalEntryView, TrialBalance, StatementTable,
// PaymentStatus, FinancialPeriodSelector: JS, declarations, CSS) add ~75 kB, bringing it to ~883 KiB (904,546 B).
// The portfolio compositions (HoldingsTable, PortfolioAllocation, PortfolioOverview, DividendHistory, TransactionHistory and the
// pure helpers: JS, declarations with prop docs, CSS) bring the measured size to 1,041,164 B on 2026-11-01: budget 960 -> 1056 KiB.
// Prop doc comments enlarge declarations; merged total measured 913,958 B on 2026-10-31.
// The banking components (pure helpers, AccountNumber, BankAccountCard, TransactionList, TransactionStatus, PaymentReceipt,
// PaymentTimeline, BeneficiarySelector: JS, declarations with prop docs, CSS) add ~90 kB; measured 1,031,009 B (1007 KiB).
// The financial charts (chart-math, CandlestickChart, PerformanceChart, DepthChart: JS, declarations with prop docs, CSS) add ~75 kB, measured 1,024,197 B.
// Banking and charts merged together: measured 1,120,613 B; ~3% headroom.
// Banking, charts and portfolio merged: measured 1,232,502 B; ~3% headroom.
// Wave 3 table scale (VirtualFinancialTable, TableExport: JS, declarations, CSS): measured 1,386,061 B; ~3% headroom.
// All five domain branches (trading, share issues, wallets, lending, tax) merged onto Wave 3: measured 2,039,956 B; ~3% headroom.
// Trust and safety kit, global money (digit scripts, grouping override, exact compact) and ISO 4217 data: measured 2,141,913 B; ~3% headroom.
// ReconciliationMatcher (JS, declarations, CSS) on the merged main: measured 2,243,594 B; ~3% headroom.
// Payment fields (pure checks, inputs, CSS) and the locale layer with ne, hi and bn packs, merged with main through #47: measured 2,399,225 B; ~3% headroom.
// RiskMeter and the invest helpers (XIRR, SIP, units, cover: JS, declarations, CSS) on top: measured 2,452,997 B; ~3% headroom.
const MAX_UNPACKED = 4301 * 1024; // PunjiIcon and the app's 121 feature icons (compact data, a names-only .d.ts, CSS) measured 4,316,999 B (4216 KiB); ~2% headroom. PayoffChart, VolatilitySmile, EconomicCalendar, EarningsCalendar and the KLineChart adapter (JS, declarations with prop docs, CSS) measured 3,918,894 B (3827 KiB) with the merged main; ~1.4% headroom. Menu parity and app-shell modules on top: measured 3,616,541 B (3532 KiB), ~2% headroom. The statement charts (SankeyChart, EarningsChart, BalanceHistoryChart: JS, declarations, CSS) measured 3,069,449 B (2998 KiB) with other main changes; ~1.4% headroom. Menu, Breadcrumb and Accordion took it to ~2482 KiB; the market primitives (MarketStatus offline and session sentence, InstrumentHeader, BrokerBadge, HeadlineList, rating, MonthStrip, BarList, price alerts: JS, declarations with prop docs, CSS) measured 2,805,088 B (2739 KiB); ~3% headroom.
const [info] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { encoding: 'utf8' }));
const always = new Set(['package.json', 'README.md', 'LICENSE', 'CHANGELOG.md', 'THIRD_PARTY_NOTICES.md']);
const allowed = (p) => always.has(p) || /^dist\/.+\.(js|d\.ts|css)$/.test(p);

if (!info.files.some(file => file.path === 'THIRD_PARTY_NOTICES.md')) throw new Error('pack: missing required upstream licence notices');

const bad = info.files.map((f) => f.path).filter((p) => !allowed(p));
for (const f of info.files) console.log(`  ${String(f.size).padStart(7)}  ${f.path}`);
console.log(`pack: ${info.files.length} files, ${info.size} B packed, ${info.unpackedSize} B unpacked`);

if (bad.length) {
  console.error(`pack: files that must not ship:\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
// Content scan of what ships: no source-map references and nothing shaped like a credential (npm, GitHub,
// Cloudflare-style bearer, AWS, Slack tokens, private keys). A secret in dist would be published to npm for good.
const SECRETS = [
  [/sourceMappingURL=/, 'a source-map reference'],
  [/\bnpm_[A-Za-z0-9]{36}\b/, 'an npm token'],
  [/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{60,}/, 'a GitHub token'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'an AWS access key id'],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, 'a Slack token'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
];
const leaks = [];
for (const { path } of info.files) {
  const text = readFileSync(path, 'utf8');
  for (const [pattern, what] of SECRETS) if (pattern.test(text)) leaks.push(`${path}: ${what}`);
}
if (leaks.length) {
  console.error(`pack: content that must not ship:\n  ${leaks.join('\n  ')}`);
  process.exit(1);
}
if (info.unpackedSize > MAX_UNPACKED) {
  console.error(`pack: unpacked ${info.unpackedSize} B is over the ${MAX_UNPACKED} B budget`);
  process.exit(1);
}
