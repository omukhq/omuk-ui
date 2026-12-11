import { expect, test } from 'bun:test';
import { isVersion, releaseChangelog } from './release-lib';

test('a version is plain semver, without a v', () => {
  expect(isVersion('1.0.0-alpha.36')).toBe(true);
  expect(isVersion('2.1.0')).toBe(true);
  expect(isVersion('v1.0.0')).toBe(false);
  expect(isVersion('1.0')).toBe(false);
});

test('the Unreleased notes move under the new version', () => {
  const text = [
    '# Changelog',
    '',
    '## [Unreleased]',
    '',
    '### Fixed',
    '',
    '- A fix.',
    '',
    '## [1.0.0] - 2026-12-01',
    '',
    '- Old.',
    '',
  ].join('\n');
  expect(releaseChangelog(text, '1.0.1', '2026-12-12')).toBe(
    [
      '# Changelog',
      '',
      '## [Unreleased]',
      '',
      '## [1.0.1] - 2026-12-12',
      '',
      '### Fixed',
      '',
      '- A fix.',
      '',
      '## [1.0.0] - 2026-12-01',
      '',
      '- Old.',
      '',
    ].join('\n'),
  );
});

test('a release with no notes is refused', () => {
  const text = '# Changelog\n\n## [Unreleased]\n\n## [1.0.0] - 2026-12-01\n';
  expect(() => releaseChangelog(text, '1.0.1', '2026-12-12')).toThrow('empty');
});
