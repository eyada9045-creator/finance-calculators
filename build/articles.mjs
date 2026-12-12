/* Article index. Combines the four content files, checks the links between
   articles and calculators, and reports word counts. */

import { articlesA } from './articles-a.mjs';
import { articlesB } from './articles-b.mjs';
import { articlesC } from './articles-c.mjs';
import { articlesD } from './articles-d.mjs';
import { articlesE } from './articles-e.mjs';
import { CALCS } from '../assets/calculators.js';

export const ARTICLES = [...articlesA, ...articlesB, ...articlesC, ...articlesD, ...articlesE];

export const ORDERED_CALCULATORS = Object.keys(CALCS);

export const ARTICLES_BY_SLUG = Object.fromEntries(ARTICLES.map((article) => [article.slug, article]));

export function wordCount(article) {
  const text = [article.standfirst, ...article.sections.flatMap((section) => [section.h, ...section.p])].join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(article) {
  return Math.max(3, Math.round(wordCount(article) / 200));
}

export function articlesForCalculator(slug) {
  return ARTICLES.filter((article) => article.calculators.includes(slug));
}

/** Fails the build when an article is orphaned, mislinked or the wrong length. */
export function checkArticles() {
  const problems = [];
  ARTICLES.forEach((article) => {
    const words = wordCount(article);
    if (words < 800 || words > 1200) problems.push(`${article.slug}: ${words} words (needs 800-1200)`);
    if (article.title.length > 60) problems.push(`${article.slug}: title ${article.title.length} chars`);
    if (article.calculators.length < 2) problems.push(`${article.slug}: links ${article.calculators.length} calculators`);
    article.calculators.forEach((slug) => {
      if (!CALCS[slug]) problems.push(`${article.slug}: unknown calculator ${slug}`);
    });
    if (article.related.length < 2) problems.push(`${article.slug}: links ${article.related.length} articles`);
    article.related.forEach((slug) => {
      if (!ARTICLES_BY_SLUG[slug]) problems.push(`${article.slug}: unknown article ${slug}`);
    });
  });
  ARTICLES.forEach((article) => {
    const inbound = ARTICLES.filter((other) => other.related.includes(article.slug));
    if (inbound.length === 0) problems.push(`${article.slug}: no other article links to it`);
  });
  ORDERED_CALCULATORS.forEach((slug) => {
    if (articlesForCalculator(slug).length === 0) problems.push(`calculator ${slug} has no article linking to it`);
  });
  return problems;
}
