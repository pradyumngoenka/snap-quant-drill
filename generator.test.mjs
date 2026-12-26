// Independent checks for every question template.
//
// Each template reports the numbers it used in `params`. The tests below
// recompute the answer from those numbers with their own formula, written
// separately from the template, and compare. They also check that every
// question really has four distinct options with exactly one right answer.
//
// Run with: node generator.test.mjs

import { TEMPLATES, TOPICS, createRng, generateQuestion, generateFromTemplate } from './generator.js';

const RUNS_PER_TEMPLATE = 3000;

let failures = 0;
function fail(message) {
  failures += 1;
  if (failures <= 25) console.error('FAIL: ' + message);
}

function close(a, b) {
  return Math.abs(a - b) < 1e-6;
}

// Recomputations, one per template id, written without looking at the template.
const independentAnswer = {
  'percent-change': ({ p, q }) => (((100 + p) * (100 - q)) / 100) - 100,
  'profit-percent': ({ cost, selling }) => ((selling - cost) / cost) * 100,
  'partnership-share': ({ a, b, total }) => (total * a) / (a + b),
  'work-together': ({ a, b }) => 1 / (1 / a + 1 / b),
  'average-speed': ({ x, y }) => {
    const d = 60; // any equal distance works
    return (2 * d) / (d / x + d / y);
  },
  'average-replacement': ({ n, oldAverage, removed, added }) => (n * oldAverage - removed + added) / n,
  'ci-si-difference': ({ principal, rate }) =>
    principal * ((1 + rate / 100) ** 2 - 1) - (principal * rate * 2) / 100,
  'mixture-add-water': ({ m, a, b, c }) => {
    const milk = (m * a) / (a + b);
    const water = (m * b) / (a + b);
    // water that makes milk : water equal a : c
    return (milk * c) / a - water;
  },
  'committee-count': ({ n, k }) => {
    const fact = (v) => (v <= 1 ? 1 : v * fact(v - 1));
    return fact(n) / (fact(k) * fact(n - k));
  },
  'area-percent': ({ x }) => ((1 + x / 100) ** 2 - 1) * 100,
  'series-next': ({ kind, start, diff, ratio }) =>
    kind === 'ap' ? start + 5 * diff : start * ratio ** 4
};

const rng = createRng(20261226);

for (const template of TEMPLATES) {
  if (!independentAnswer[template.id]) {
    fail('no independent check written for template ' + template.id);
    continue;
  }
  if (!TOPICS.some((t) => t.id === template.topic)) {
    fail('template ' + template.id + ' uses unknown topic ' + template.topic);
  }

  for (let i = 0; i < RUNS_PER_TEMPLATE; i += 1) {
    const built = template.generate(rng);
    const where = template.id + ' run ' + i;

    if (!built || typeof built.prompt !== 'string' || built.prompt.length < 20) {
      fail(where + ': prompt missing or too short');
      continue;
    }
    if (!Number.isFinite(built.answer)) {
      fail(where + ': answer is not a finite number');
      continue;
    }
    if (!Array.isArray(built.steps) || built.steps.length < 2) {
      fail(where + ': fewer than two worked-solution steps');
      continue;
    }

    const expected = independentAnswer[template.id](built.params);
    if (!Number.isFinite(expected)) {
      fail(where + ': independent recomputation gave a non-number (' + expected + ')');
    } else if (!close(expected, built.answer)) {
      fail(where + ': template says ' + built.answer + ', independent maths says ' + expected + ' (' + JSON.stringify(built.params) + ')');
    }

    // The options as the app would build them.
    const question = generateFromTemplate(template.id, createRng(i + 1));
    const texts = question.choices.map((c) => c.text);
    if (question.choices.length !== 4) fail(where + ': ' + question.choices.length + ' options, expected 4');
    if (question.choices.filter((c) => c.correct).length !== 1) fail(where + ': not exactly one correct option');
    if (new Set(texts).size !== texts.length) fail(where + ': duplicate option text ' + JSON.stringify(texts));
    if (texts.some((t) => !t || t.includes('NaN') || t.includes('undefined') || t.includes('Infinity'))) {
      fail(where + ': broken option text ' + JSON.stringify(texts));
    }
  }
}

// Whole-question checks across mixed topics.
for (let i = 0; i < 4000; i += 1) {
  const question = generateQuestion(rng, TOPICS.map((t) => t.id));
  const where = 'mixed run ' + i;
  const correct = question.choices.filter((c) => c.correct);
  if (correct.length !== 1) fail(where + ': not exactly one correct option');
  if (correct[0].text !== question.answerText) fail(where + ': correct option does not match answerText');
  if (question.steps[question.steps.length - 1] !== 'Answer: ' + question.answerText) {
    fail(where + ': last solution line does not state the answer');
  }
  if (/NaN|undefined|Infinity/.test(question.prompt + question.steps.join(' '))) {
    fail(where + ': broken text in prompt or solution');
  }
}

// A single selected topic must only produce that topic.
for (const topic of TOPICS) {
  for (let i = 0; i < 200; i += 1) {
    const question = generateQuestion(rng, [topic.id]);
    if (question.topic !== topic.id) fail('topic filter leaked: asked ' + topic.id + ', got ' + question.topic);
  }
}

if (failures) {
  console.error('\n' + failures + ' failure(s)');
  process.exit(1);
}
console.log('All checks passed: ' + TEMPLATES.length + ' templates, ' + RUNS_PER_TEMPLATE + ' runs each, plus mixed and topic-filter runs.');
