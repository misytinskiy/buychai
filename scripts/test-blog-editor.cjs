const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { toDocument, validateDocument, documentText, validLink } = require('../app/blog/document.ts');
const { initialDraft, validateDraft } = require('../app/blog/draft.ts');
const old = [{ type: 'heading', level: 2, text: 'Заголовок' }, { type: 'paragraph', text: 'Первая строка\nВторая строка' }, { type: 'quote', text: 'Цитата', attribution: 'Автор' }, { type: 'gallery', format: 'square', images: [{ src: '/blog/matcha.jpg', alt: 'Матча', caption: 'Подпись' }] }];
const converted = toDocument(old);
assert.equal(converted.content[1].content[1].type, 'hardBreak');
assert.ok(documentText(converted).includes('Автор'));
assert.deepEqual(validateDocument(converted, true), converted);
assert.deepEqual(toDocument([{ type: 'document', version: 1, document: converted }]), converted);
assert.ok(!validLink('javascript:alert(1)'));
assert.ok(!validLink('//evil.test'));
const text = { type: 'paragraph', content: [{ type: 'text', text: 'Привет', marks: [{ type: 'bold' }, { type: 'link', attrs: { href: 'https://example.com' } }] }] };
const columns = { type: 'doc', content: [{ type: 'columns', content: [1, 2].map(() => ({ type: 'column', content: [text] })) }] };
assert.doesNotThrow(() => validateDocument(columns, true));
assert.throws(() => validateDocument({ type: 'doc', content: [{ type: 'script', text: 'alert(1)' }] }));
assert.throws(() => validateDocument({ type: 'doc', content: [{ ...text, content: [{ type: 'text', text: 'Bad', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }] }] }));
assert.throws(() => validateDocument({ type: 'doc', content: [{ type: 'columns', content: [{ type: 'column', content: [text] }] }] }));
const gallery = { type: 'doc', content: [text, { type: 'gallery', attrs: { images: [], columns: 2, format: 'landscape' } }] };
assert.doesNotThrow(() => validateDocument(gallery));
assert.throws(() => validateDocument(gallery, true));
assert.doesNotThrow(() => validateDraft(initialDraft()));
assert.throws(() => validateDraft(initialDraft(), true));
const d = { ...initialDraft(), title: 'Тест', slug: 'test', category: 'Чай', image: '/photo.png', alt: 'Фото', intro: 'Анонс', document: converted };
assert.doesNotThrow(() => validateDraft(d, true));
assert.throws(() => validateDraft({ ...d, published_at: '2026-02-31' }));
assert.throws(() => validateDraft({ ...d, image: 'javascript:alert(1)' }));
console.log('Blog document: conversion, nesting, links, galleries, validation — passed');

const { suggestSlug, publicationIssues } = require('../app/staff/blog/editor/draft-ux.ts');
assert.equal(suggestSlug('Чай без спешки!'), 'chay-bez-speshki');
assert.equal(suggestSlug('Шай мәдениеті'), 'shay-madenieti');
assert.equal(suggestSlug('Tea & rituals'), 'tea-rituals');
assert.deepEqual(publicationIssues(d), {});
assert.ok(publicationIssues({ ...d, image: '', alt: '' }).image);
assert.ok(publicationIssues({ ...d, image: 'javascript:alert(1)' }).image);
assert.ok(publicationIssues({ ...d, published_at: '2026-02-31' }).published_at);
assert.ok(publicationIssues({ ...d, document: gallery }).document);
console.log('Blog UX: slug suggestions and field-specific publication errors — passed');

const { articlePhotos } = require('../app/blog/cover.ts');
const cover = { src: '/card.jpg', alt: 'Только для карточки' };
const withCover = { ...converted, cover };
assert.deepEqual(validateDraft({ ...d, document: withCover }, true).document, withCover);
assert.deepEqual(initialDraft({ tags: [], blocks: [{ type: 'document', version: 1, document: withCover }] }).document, withCover);
assert.equal(documentText(withCover), documentText(converted));
assert.throws(() => validateDocument({ ...converted, cover: { ...cover, src: '//evil.test/a.jpg' } }));
assert.throws(() => validateDocument({ ...converted, cover: { ...cover, alt: '' } }, true));
const photo = { src: '/drink.jpg', alt: 'Напиток' };
assert.deepEqual(articlePhotos({ ...withCover, content: [
 ...converted.content,
 { type: 'columns', content: [{ type: 'column', content: [converted.content[3], { type: 'gallery', attrs: { images: [{ ...photo, alt: '' }] } }] }] },
 { type: 'recipe', attrs: { recipe: { photo } } },
] }), [{ src: '/blog/matcha.jpg', alt: 'Матча' }, photo]);
console.log('Blog covers: independent metadata, nested images and deduplication — passed');
