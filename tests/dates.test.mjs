import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const datesUrl = new URL('../src/utils/dates.ts', import.meta.url);

describe('date helpers (timezone independent)', () => {
  const script = `
    const m = await import(${JSON.stringify(datesUrl.href)});
    const d = new Date('2026-06-01');
    const edge = new Date('2026-01-01');
    console.log(JSON.stringify([
      m.formatMonthYear(d, 'short'),
      m.formatMonthYear(d),
      m.formatMonthYear(d, 'long'),
      m.toYearMonthString(d),
      m.toPlainDateString(d),
      m.formatMonthYear(edge, 'short'),
      m.toYearMonthString(edge),
      m.toPlainDateString(edge),
    ]));
  `;
  const expected = ['Jun 2026', 'Jun 2026', 'June 2026', '2026-06', '2026-06-01', 'Jan 2026', '2026-01', '2026-01-01'];

  for (const tz of ['UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Pacific/Kiritimati']) {
    test(`matches expected output under TZ=${tz}`, () => {
      const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        env: { ...process.env, TZ: tz },
        cwd: fileURLToPath(new URL('..', import.meta.url)),
        encoding: 'utf8',
      });
      assert.deepEqual(JSON.parse(out.trim()), expected);
    });
  }
});
