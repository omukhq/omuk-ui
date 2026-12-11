// The pure parts of `bun run release` (./release.ts), kept apart so they
// can be tested.

const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/;

/** Whether `version` is a plain semantic version, without a leading v. */
export function isVersion(version: string): boolean {
  return VERSION.test(version);
}

/**
 * The changelog with its Unreleased notes moved under a new heading for
 * `version`, and a new, empty Unreleased section above it. Throws when
 * there are no notes: a release must say what changed.
 */
export function releaseChangelog(
  text: string,
  version: string,
  date: string,
): string {
  const heading = '## [Unreleased]';
  const start = text.indexOf(heading);
  if (start < 0)
    throw new Error('CHANGELOG.md has no "## [Unreleased]" section.');
  const after = start + heading.length;
  const next = text.indexOf('\n## [', after);
  const notes = text.slice(after, next < 0 ? undefined : next).trim();
  if (!notes) {
    throw new Error(
      'The Unreleased section of CHANGELOG.md is empty: add the notes first.',
    );
  }
  return `${text.slice(0, after)}\n\n## [${version}] - ${date}\n\n${notes}\n${
    next < 0 ? '' : text.slice(next)
  }`;
}
