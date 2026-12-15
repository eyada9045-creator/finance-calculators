// Tell IndexNow (Bing, Yandex and others) that the site changed.
// Run after a deploy: node scripts/indexnow.mjs
// It reads every URL from sitemap.xml, so nothing has to be listed twice.
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const domain = readFileSync(new URL('../build/domain.txt', import.meta.url), 'utf8').trim().replace(/\/$/, '');

// The key file lives at the site root as <key>.txt and contains the key itself.
const keyFile = readdirSync(root).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) throw new Error('no IndexNow key file at the repo root');
const key = readFileSync(`${root}${keyFile}`, 'utf8').trim();

const sitemap = readFileSync(`${root}sitemap.xml`, 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
if (urlList.length === 0) throw new Error('sitemap.xml lists no URLs');

const host = new URL(domain).host;
const body = {
  host,
  key,
  keyLocation: `${domain}/${keyFile}`,
  urlList,
};

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});

console.log(`IndexNow: ${response.status} ${response.statusText} for ${urlList.length} URLs on ${host}`);
const text = await response.text();
if (text.trim()) console.log(text.trim().slice(0, 500));
process.exit(response.ok ? 0 : 1);
