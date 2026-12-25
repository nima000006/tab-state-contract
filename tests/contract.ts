import type { Page } from '@playwright/test';

type Expected = {
  origin: string;
  label: string;
  marker: 'alpha' | 'beta' | null;
};
export async function assertTabContract(page: Page, expected: Expected) {
  const actual = await page.evaluate(() => ({
    origin: location.origin,
    label: new URL(location.href).searchParams.get('tab') || 'primary',
    marker: sessionStorage.getItem('demo.tab-state-contract.marker')
  }));
  for (const field of ['origin', 'label', 'marker'] as const) {
    if (actual[field] !== expected[field]) {
      throw new Error('Tab contract mismatch: ' + field + '; expected ' +
        JSON.stringify(expected[field]) + ', got ' + JSON.stringify(actual[field]));
    }
  }
}
