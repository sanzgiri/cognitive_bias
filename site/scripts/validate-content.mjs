import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const siteRoot = process.cwd();
const projectRoot = path.resolve(siteRoot, '..');
const contentDir = path.join(projectRoot, 'content', 'biases');
const csvPath = path.join(projectRoot, 'Master_Cognitive_Biases_Complete_Full.csv');
const reportPath = path.join(projectRoot, 'reports', 'content-audit.json');
const requiredSections = [
  'Definition',
  'How it works',
  'Evidence and limitations',
  'Examples',
  'How to reduce its influence',
  'References',
];
const required = [
  'title',
  'bias_id',
  'category',
  'subcategory',
  'domain_tags',
  'short_definition',
  'wiki_url',
  'source_url',
  'source_name',
  'generator_model',
  'review_status',
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      value += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(value);
      value = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(value);
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = '';
    } else {
      value += char;
    }
  }
  if (value || row.length) {
    row.push(value);
    rows.push(row);
  }

  const [headers, ...data] = rows;
  return data.map((cells) => Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ''])));
}

function normalizeName(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\bthe\b/g, '')
    .replace(/benjamin/g, 'ben')
    .replace(/incentives/g, 'incentive')
    .replace(/[^a-z0-9]/g, '');
}

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const csvRows = parseCsv(fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, ''));
const csvIds = new Set(csvRows.map((row) => row.bias_id));
const csvById = new Map(csvRows.map((row) => [row.bias_id, row]));
const files = fs.readdirSync(contentDir).filter((name) => name.endsWith('.md')).sort();
const errors = [];
const warnings = [];
const records = [];
const seenIds = new Map();
const seenTitles = new Map();
const normalizedGroups = new Map();

for (const file of files) {
  const filePath = path.join(contentDir, file);
  const parsed = matter(fs.readFileSync(filePath, 'utf8'));
  const id = file.replace(/\.md$/, '');
  const words = countWords(parsed.content);

  for (const field of required) {
    if (parsed.data[field] === undefined || parsed.data[field] === null || parsed.data[field] === '') {
      errors.push({ code: 'missing-frontmatter', file, field });
    }
  }
  if (parsed.data.bias_id !== id) errors.push({ code: 'id-file-mismatch', file, value: parsed.data.bias_id });
  if (!csvIds.has(id)) errors.push({ code: 'orphan-content', file });
  if (seenIds.has(parsed.data.bias_id)) errors.push({ code: 'duplicate-id', file, other: seenIds.get(parsed.data.bias_id) });
  if (seenTitles.has(parsed.data.title)) warnings.push({ code: 'duplicate-title', file, other: seenTitles.get(parsed.data.title) });
  if (parsed.data.wiki_url && !/^https?:\/\//.test(parsed.data.wiki_url)) errors.push({ code: 'invalid-legacy-source-url', file });
  if (parsed.data.source_url && !/^https?:\/\//.test(parsed.data.source_url)) errors.push({ code: 'invalid-source-url', file });

  seenIds.set(parsed.data.bias_id, file);
  seenTitles.set(parsed.data.title, file);
  const normalized = normalizeName(parsed.data.title);
  const group = normalizedGroups.get(normalized) ?? [];
  group.push(file);
  normalizedGroups.set(normalized, group);

  if (/A cognitive pattern or tendency called/i.test(parsed.data.short_definition ?? '')) {
    warnings.push({ code: 'generic-definition', file });
  }
  if (words < 500) warnings.push({ code: 'short-article', file, words });
  if (/^.+\n=+\s*$/m.test(parsed.content) || /^#\s+/m.test(parsed.content)) {
    warnings.push({ code: 'duplicate-title-heading', file });
  }
  if (!/^References?\s*\n[-=]+/im.test(parsed.content) && !/^##?\s+References?/im.test(parsed.content)) {
    warnings.push({ code: 'missing-references-section', file });
  }
  if (!/https?:\/\//.test(parsed.content)) warnings.push({ code: 'no-inline-source-link', file });
  for (const section of requiredSections) {
    const escaped = section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`^##\\s+${escaped}\\s*$`, 'im').test(parsed.content)) {
      errors.push({ code: 'missing-required-section', file, section });
    }
  }
  const markdownLinkStarts = (parsed.content.match(/\[[^\]]+\]\(/g) ?? []).length;
  const completeMarkdownLinks = (parsed.content.match(/\[[^\]]+\]\([^\n)]*\)/g) ?? []).length;
  if (markdownLinkStarts !== completeMarkdownLinks) {
    errors.push({ code: 'malformed-markdown-link', file });
  }
  if (parsed.data.generator_model === 'unknown-legacy') {
    warnings.push({ code: 'unknown-legacy-generator', file });
  }

  records.push({
    id,
    title: parsed.data.title,
    category: parsed.data.category,
    words,
    source: parsed.data.wiki_url,
    primary_sources: csvById.get(id)?.primary_sources ?? '',
  });
}

for (const id of csvIds) {
  if (!seenIds.has(id)) errors.push({ code: 'missing-content', id });
}
for (const [normalized, group] of normalizedGroups) {
  if (normalized && group.length > 1) warnings.push({ code: 'probable-duplicate-concept', normalized, files: group });
}

const summary = {
  generated_at: new Date().toISOString(),
  csv_records: csvRows.length,
  markdown_files: files.length,
  errors: errors.length,
  warnings: warnings.length,
  generic_definitions: warnings.filter((item) => item.code === 'generic-definition').length,
  articles_under_500_words: warnings.filter((item) => item.code === 'short-article').length,
  duplicate_title_headings: warnings.filter((item) => item.code === 'duplicate-title-heading').length,
  probable_duplicate_concepts: warnings.filter((item) => item.code === 'probable-duplicate-concept').length,
  unknown_legacy_generators: warnings.filter((item) => item.code === 'unknown-legacy-generator').length,
};

const report = { summary, errors, warnings, records };
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
console.log(`Report: ${reportPath}`);
if (errors.length > 0) process.exitCode = 1;
