// Releases a new version in one command:
//
//   bun run release 1.0.0-alpha.36
//
// It sets the version in package.json and cli/package.json, moves the changelog's Unreleased
// notes under it, makes the agent docs again, runs the checks, commits,
// tags v<version> and pushes. GitHub then publishes the tag to npm
// (.github/workflows/publish.yml). Write the notes under "## [Unreleased]"
// in CHANGELOG.md first.

import { join } from 'node:path';
import { $ } from 'bun';
import { isVersion, releaseChangelog } from './release-lib';

const ROOT = join(import.meta.dir, '..');
const version = process.argv[2] ?? '';

function fail(message: string): never {
  process.stderr.write(`release: ${message}\n`);
  process.exit(1);
}

if (!isVersion(version))
  fail('give the new version, for example: bun run release 1.0.0-alpha.36');

$.cwd(ROOT);
const branch = (await $`git branch --show-current`.text()).trim();
if (branch !== 'main') fail(`release from main, not ${branch}.`);
if ((await $`git status --porcelain`.text()).trim()) {
  fail(
    'commit or stash the changes first: the release commit holds only the release.',
  );
}
await $`git pull --ff-only --quiet`;
if ((await $`git tag --list v${version}`.text()).trim())
  fail(`tag v${version} already exists.`);

// The kit (@omuk/ui) and the command (@omuk/cli) share one version.
for (const file of ['package.json', 'cli/package.json']) {
  const packageFile = Bun.file(join(ROOT, file));
  const pkg = await packageFile.text();
  const current = /"version": "([^"]+)"/.exec(pkg)?.[1];
  if (!current) fail(`${file} has no version.`);
  await Bun.write(
    packageFile,
    pkg.replace(`"version": "${current}"`, `"version": "${version}"`),
  );
}

const changelogFile = Bun.file(join(ROOT, 'CHANGELOG.md'));
const today = new Date().toISOString().slice(0, 10);
try {
  await Bun.write(
    changelogFile,
    releaseChangelog(await changelogFile.text(), version, today),
  );
} catch (error) {
  await $`git checkout -- package.json cli/package.json`;
  fail(error instanceof Error ? error.message : String(error));
}

await $`bun run agent-docs`;
await $`bun run check`;
await $`git add -A`;
await $`git commit --quiet -m ${`Release ${version}`}`;
await $`git tag v${version}`;
await $`git push --quiet origin main v${version}`;
process.stdout.write(
  `Released v${version}: GitHub publishes it to npm (the Actions tab shows the run).\n`,
);
