// Build the deployable output into dist/.
// Only the files a visitor should be able to fetch are copied: the pages, their
// assets and the crawler files. Tests, build scripts and repository plumbing stay out.
import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const rootFiles = readdirSync(root);
const pages = rootFiles.filter((f) => f.endsWith('.html'));
// The IndexNow key file has to be served from the site root, so it is copied
// with the crawler files. It is the key itself, in plain text.
const indexNowKey = readdirSync(root).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
const extras = [
  'sitemap.xml',
  'robots.txt',
  'ads.txt',
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
  '_redirects',
  ...(indexNowKey ? [indexNowKey] : []),
];

let copied = 0;
for (const file of [...pages, ...extras]) {
  cpSync(join(root, file), join(dist, file));
  copied += 1;
}

for (const dir of ['assets', 'articles', 'case-studies']) {
  cpSync(join(root, dir), join(dist, dir), {
    recursive: true,
    filter: (source) => !source.endsWith('.DS_Store'),
  });
}

// A worker deploy needs the assets directory to exist and be non-empty; the
// count below is printed so a truncated build is visible in the deploy log.
function countFiles(dir) {
  let n = 0;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    n += statSync(full).isDirectory() ? countFiles(full) : 1;
  }
  return n;
}

const total = countFiles(dist);
console.log(`dist/ built: ${copied} root files plus assets/, articles/ and case-studies/, ${total} files total`);
if (!pages.length) throw new Error('no html pages found');
if (total < 40) throw new Error(`only ${total} files in dist, expected the whole site`);
