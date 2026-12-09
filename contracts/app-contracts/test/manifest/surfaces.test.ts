import { describe, expect, it } from 'vitest';

import { errorsOf, manifest, manifestOf } from './helpers.ts';

describe('surfaces', () => {
  it('rejects a manifest that asks for nothing', () => {
    expect(errorsOf(manifest({ surfaces: [] }))).toEqual([
      { path: 'surfaces', message: 'Expected at least one surface' },
    ]);
    expect(errorsOf(manifest({ surfaces: undefined }))[0]?.path).toBe('surfaces');
  });

  it('leaves out a surface of a type Ghost doesn’t know', () => {
    expect(
      manifestOf(
        manifest({
          surfaces: [
            { type: 'card', url: '/card' },
            { type: 'admin_page', url: '/admin' },
          ],
        }),
      ).surfaces,
    ).toEqual([{ type: 'admin_page', url: 'https://podcast.example.com/admin' }]);
  });

  it('still needs a surface Ghost knows', () => {
    expect(errorsOf(manifest({ surfaces: [{ type: 'card', url: '/card' }] }))).toEqual([
      { path: 'surfaces', message: 'Expected at least one surface' },
    ]);
  });

  it('refuses a surface without a type, by its place in the manifest', () => {
    expect(
      errorsOf(
        manifest({
          surfaces: [{ type: 'card' }, { type: 'admin_page', url: '/admin' }, { url: '/x' }],
        }),
      ),
    ).toEqual([{ path: 'surfaces[2].type', message: expect.stringContaining('admin_page') }]);
    expect(
      errorsOf(
        manifest({
          surfaces: [{ type: 'card' }, { type: 'admin_page', url: 'https://other.example.com/' }],
        }),
      ),
    ).toEqual([{ path: 'surfaces[1].url', message: expect.stringContaining('own origin') }]);
  });

  it('rejects a second admin page', () => {
    expect(
      errorsOf(
        manifest({
          surfaces: [
            { type: 'admin_page', url: '/admin' },
            { type: 'admin_page', url: '/other' },
          ],
        }),
      ),
    ).toEqual([{ path: 'surfaces[1]', message: 'Expected at most one admin_page surface' }]);
  });
});
