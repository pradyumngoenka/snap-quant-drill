// Question templates for the SNAP quant drill.
//
// Every template returns the numbers it used in `params`, and nothing else in
// the app depends on how a question was made. tests/generator.test.mjs uses
// those params to recompute each answer a second, independent way, so a
// template that quietly drifts from its own worked solution fails the tests.

export const TOPICS = [
  { id: 'percent', label: 'Percentages' },
  { id: 'profit', label: 'Profit and loss' },
  { id: 'ratio', label: 'Ratio and partnership' },
  { id: 'work', label: 'Time and work' },
  { id: 'speed', label: 'Speed and distance' },
  { id: 'average', label: 'Averages' },
  { id: 'interest', label: 'Interest' },
  { id: 'mixture', label: 'Mixtures' },
  { id: 'counting', label: 'Permutations and combinations' },
  { id: 'mensuration', label: 'Mensuration' },
  { id: 'series', label: 'Number series' }
];

const TOPIC_LABEL = Object.fromEntries(TOPICS.map((t) => [t.id, t.label]));

// Small seeded PRNG (mulberry32) so tests can replay a run.
export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

const numberFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function formatNumber(n) {
  return numberFormat.format(round2(n));
}

export function formatWithUnit(value, unit) {
  if (unit === '₹') return '₹' + formatNumber(value);
  if (unit === '%') return formatNumber(value) + '%';
  if (!unit) return formatNumber(value);
  return formatNumber(value) + ' ' + unit;
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

const templates = [
  {
    id: 'percent-change',
    topic: 'percent',
    generate(rng) {
      const p = pick(rng, [10, 15, 20, 25, 30, 40]);
      let q = pick(rng, [5, 10, 15, 20, 25]);
      while (q === p) q = pick(rng, [5, 10, 15, 20, 25]);
      const answer = round2(p - q - (p * q) / 100);
      return {
        prompt:
          'A number is first increased by ' + p + '% and then decreased by ' + q +
          '%. What is the net percentage change?',
        answer,
        unit: '%',
        distractors: [p - q, -(p - q), p + q],
        params: { p, q },
        steps: [
          'Take the original number as 100.',
          'After a ' + p + '% increase: 100 × ' + (1 + p / 100) + ' = ' + round2(100 * (1 + p / 100)) + '.',
          'After a ' + q + '% decrease: ' + round2(100 * (1 + p / 100)) + ' × ' + round2(1 - q / 100) + ' = ' + round2(100 * (1 + p / 100) * (1 - q / 100)) + '.',
          'Net change = ' + round2(100 * (1 + p / 100) * (1 - q / 100)) + ' − 100 = ' + answer + '%.'
        ]
      };
    }
  },
  {
    id: 'profit-percent',
    topic: 'profit',
    generate(rng) {
      const cost = intBetween(rng, 4, 30) * 50; // 200 to 1500, in steps of 50
      const percent = pick(rng, [8, 10, 12, 15, 20, 25]);
      const selling = round2(cost * (1 + percent / 100));
      return {
        prompt:
          'A trader buys an item for ₹' + formatNumber(cost) + ' and sells it for ₹' +
          formatNumber(selling) + '. What is the profit percentage?',
        answer: percent,
        unit: '%',
        distractors: [
          round2((selling - cost) / selling * 100), // profit taken on the selling price
          percent + 5,
          percent - 2
        ],
        params: { cost, selling },
        steps: [
          'Profit = ₹' + formatNumber(selling) + ' − ₹' + formatNumber(cost) + ' = ₹' + formatNumber(selling - cost) + '.',
          'Profit percentage is always taken on the cost price: (' + formatNumber(selling - cost) + ' ÷ ' + formatNumber(cost) + ') × 100.',
          'That gives ' + percent + '%.'
        ]
      };
    }
  },
  {
    id: 'partnership-share',
    topic: 'ratio',
    generate(rng) {
      const a = pick(rng, [2, 3, 4, 5]);
      let b = pick(rng, [3, 4, 5, 7]);
      while (b === a) b = pick(rng, [3, 4, 5, 7]);
      const total = (a + b) * intBetween(rng, 500, 3000);
      const answer = (total * a) / (a + b);
      return {
        prompt:
          'Two partners invest in the ratio ' + a + ' : ' + b +
          '. The year-end profit is ₹' + formatNumber(total) +
          '. What is the first partner\'s share?',
        answer,
        unit: '₹',
        distractors: [(total * b) / (a + b), total / (a + b), (total * a) / b],
        params: { a, b, total },
        steps: [
          'Total parts = ' + a + ' + ' + b + ' = ' + (a + b) + '.',
          'One part = ₹' + formatNumber(total) + ' ÷ ' + (a + b) + ' = ₹' + formatNumber(total / (a + b)) + '.',
          'First partner gets ' + a + ' parts = ' + a + ' × ₹' + formatNumber(total / (a + b)) + ' = ₹' + formatNumber(answer) + '.'
        ]
      };
    }
  },
  {
    id: 'work-together',
    topic: 'work',
    generate(rng) {
      const pairs = [[12, 6], [10, 15], [20, 5], [8, 24], [9, 18], [12, 4], [30, 20], [18, 9], [15, 10], [6, 3], [24, 8], [36, 12]];
      const [a, b] = pick(rng, pairs);
      const answer = (a * b) / (a + b);
      return {
        prompt:
          'A can finish a job in ' + a + ' days and B can finish the same job in ' + b +
          ' days. Working together, how many days will they take?',
        answer,
        unit: 'days',
        distractors: [(a + b) / 2, a + b, Math.min(a, b)],
        params: { a, b },
        steps: [
          'A does 1/' + a + ' of the job in a day, B does 1/' + b + '.',
          'Together they do 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + a * b + ' of the job a day, which is 1/' + formatNumber(answer) + '.',
          'Time taken = ' + a + ' × ' + b + ' ÷ (' + a + ' + ' + b + ') = ' + formatNumber(answer) + ' days.'
        ]
      };
    }
  },
  {
    id: 'average-speed',
    topic: 'speed',
    generate(rng) {
      const pairs = [[40, 60], [30, 60], [20, 30], [40, 120], [50, 75], [60, 90], [45, 90], [24, 48], [80, 120], [30, 20]];
      const [x, y] = pick(rng, pairs);
      const answer = (2 * x * y) / (x + y);
      return {
        prompt:
          'A car covers the first half of a journey at ' + x + ' km/h and the second half at ' +
          y + ' km/h. What is its average speed for the whole journey?',
        answer,
        unit: 'km/h',
        distractors: [(x + y) / 2, x + y, (x * y) / (x + y)],
        params: { x, y },
        steps: [
          'The two halves are equal distances, so this is a harmonic mean, not a simple average.',
          'Average speed = 2 × ' + x + ' × ' + y + ' ÷ (' + x + ' + ' + y + ').',
          '= ' + formatNumber(2 * x * y) + ' ÷ ' + (x + y) + ' = ' + formatNumber(answer) + ' km/h.'
        ]
      };
    }
  },
  {
    id: 'average-replacement',
    topic: 'average',
    generate(rng) {
      const n = intBetween(rng, 5, 10);
      const oldAverage = intBetween(rng, 40, 80);
      const step = intBetween(rng, 1, 6) * n; // keeps the change per item a whole number
      const removed = intBetween(rng, 20, 60);
      const added = removed + step;
      const answer = oldAverage + step / n;
      return {
        prompt:
          'The average of ' + n + ' numbers is ' + oldAverage + '. One number, ' + removed +
          ', is replaced by ' + added + '. What is the new average?',
        answer,
        unit: '',
        distractors: [oldAverage + step, oldAverage - step / n, oldAverage],
        params: { n, oldAverage, removed, added },
        steps: [
          'The total changes by ' + added + ' − ' + removed + ' = ' + (added - removed) + '.',
          'Average change = ' + (added - removed) + ' ÷ ' + n + ' = ' + step / n + '.',
          'New average = ' + oldAverage + ' + ' + step / n + ' = ' + formatNumber(answer) + '.'
        ]
      };
    }
  },
  {
    id: 'ci-si-difference',
    topic: 'interest',
    generate(rng) {
      const principal = pick(rng, [4000, 8000, 12000, 16000, 20000, 24000]);
      const rate = pick(rng, [10, 15, 20]);
      const answer = (principal * rate * rate) / 10000;
      return {
        prompt:
          'What is the difference between the compound interest and the simple interest on ₹' +
          formatNumber(principal) + ' for 2 years at ' + rate + '% per annum, compounded annually?',
        answer,
        unit: '₹',
        distractors: [
          (principal * rate) / 100,
          (principal * rate * 2) / 100,
          (principal * rate * rate) / 1000
        ],
        params: { principal, rate },
        steps: [
          'Simple interest for 2 years = ₹' + formatNumber(principal) + ' × ' + rate + ' × 2 ÷ 100 = ₹' + formatNumber((principal * rate * 2) / 100) + '.',
          'Compound interest for 2 years = ₹' + formatNumber(principal) + ' × (1 + ' + rate + '/100)² − ₹' + formatNumber(principal) + ' = ₹' + formatNumber(principal * ((1 + rate / 100) ** 2 - 1)) + '.',
          'Difference = ₹' + formatNumber(principal * ((1 + rate / 100) ** 2 - 1) - (principal * rate * 2) / 100) + '. For 2 years this is always P × (r/100)².'
        ]
      };
    }
  },
  {
    id: 'mixture-add-water',
    topic: 'mixture',
    generate(rng) {
      const combos = [
        { m: 40, a: 3, b: 1, c: 2 },
        { m: 30, a: 2, b: 1, c: 2 },
        { m: 60, a: 5, b: 1, c: 2 },
        { m: 80, a: 3, b: 1, c: 3 },
        { m: 20, a: 4, b: 1, c: 2 },
        { m: 50, a: 3, b: 2, c: 3 },
        { m: 90, a: 4, b: 1, c: 3 },
        { m: 70, a: 5, b: 2, c: 3 }
      ];
      const { m, a, b, c } = pick(rng, combos);
      const answer = (m * (c - b)) / (a + b);
      return {
        prompt:
          'A vessel holds ' + m + ' litres of a milk-and-water mixture in the ratio ' + a + ' : ' + b +
          '. How much water must be added to make the ratio ' + a + ' : ' + c + '?',
        answer,
        unit: 'litres',
        distractors: [(m * (c - b)) / b, (m * (c - b)) / a, (m * c) / (a + b)],
        params: { m, a, b, c },
        steps: [
          'Milk in the vessel = ' + m + ' × ' + a + ' ÷ ' + (a + b) + ' = ' + formatNumber((m * a) / (a + b)) + ' litres, and it does not change.',
          'Water now = ' + m + ' × ' + b + ' ÷ ' + (a + b) + ' = ' + formatNumber((m * b) / (a + b)) + ' litres.',
          'For the ratio ' + a + ' : ' + c + ', the water needed is milk × ' + c + ' ÷ ' + a + ' = ' + formatNumber(((m * a) / (a + b)) * (c / a)) + ' litres.',
          'Water to add = ' + formatNumber(((m * a) / (a + b)) * (c / a)) + ' − ' + formatNumber((m * b) / (a + b)) + ' = ' + formatNumber(answer) + ' litres.'
        ]
      };
    }
  },
  {
    id: 'committee-count',
    topic: 'counting',
    generate(rng) {
      const n = intBetween(rng, 6, 11);
      const k = intBetween(rng, 2, 4);
      const choose = (top, bottom) => {
        let result = 1;
        for (let i = 1; i <= bottom; i += 1) result = (result * (top - bottom + i)) / i;
        return Math.round(result);
      };
      const answer = choose(n, k);
      const permutations = answer * [1, 2, 6, 24][k - 1];
      return {
        prompt:
          'From a group of ' + n + ' students, in how many ways can a committee of ' + k + ' be chosen?',
        answer,
        unit: 'ways',
        distractors: [permutations, choose(n, k - 1), answer + n],
        params: { n, k },
        steps: [
          'The order of members does not matter, so this is a combination: C(' + n + ', ' + k + ').',
          'C(' + n + ', ' + k + ') = ' + n + '! ÷ (' + k + '! × ' + (n - k) + '!).',
          '= ' + formatNumber(answer) + ' ways.'
        ]
      };
    }
  },
  {
    id: 'area-percent',
    topic: 'mensuration',
    generate(rng) {
      const x = pick(rng, [10, 20, 25, 30, 40, 50]);
      const answer = round2(2 * x + (x * x) / 100);
      return {
        prompt: 'The radius of a circle is increased by ' + x + '%. By what percentage does its area increase?',
        answer,
        unit: '%',
        distractors: [x, 2 * x, round2((x * x) / 100)],
        params: { x },
        steps: [
          'Area goes with the square of the radius, so a factor of (1 + ' + x + '/100) is applied twice.',
          'New area ÷ old area = (1 + ' + x + '/100)² = ' + round2((1 + x / 100) ** 2) + '.',
          'Increase = (' + round2((1 + x / 100) ** 2) + ' − 1) × 100 = ' + formatNumber(answer) + '%.'
        ]
      };
    }
  },
  {
    id: 'series-next',
    topic: 'series',
    generate(rng) {
      if (rng() < 0.5) {
        const start = intBetween(rng, 2, 12);
        const diff = intBetween(rng, 2, 9);
        const terms = [start, start + diff, start + 2 * diff, start + 3 * diff, start + 4 * diff];
        const answer = start + 5 * diff;
        return {
          prompt: 'Find the next term in the series: ' + terms.join(', ') + ', ___',
          answer,
          unit: '',
          distractors: [answer + diff, answer - diff, answer + 2 * diff],
          params: { kind: 'ap', start, diff },
          steps: [
            'Each term is larger than the previous one by ' + diff + '.',
            'So the next term = ' + terms[4] + ' + ' + diff + ' = ' + answer + '.'
          ]
        };
      }
      const start = intBetween(rng, 2, 6);
      const ratio = pick(rng, [2, 3]);
      const terms = [start, start * ratio, start * ratio ** 2, start * ratio ** 3];
      const answer = start * ratio ** 4;
      return {
        prompt: 'Find the next term in the series: ' + terms.join(', ') + ', ___',
        answer,
        unit: '',
        distractors: [answer * ratio, answer - ratio, terms[3] + ratio],
        params: { kind: 'gp', start, ratio },
        steps: [
          'Each term is the previous term multiplied by ' + ratio + '.',
          'So the next term = ' + terms[3] + ' × ' + ratio + ' = ' + answer + '.'
        ]
      };
    }
  }
];

export const TEMPLATES = templates;

// ---------------------------------------------------------------------------
// Turning a template's numbers into a four-option question
// ---------------------------------------------------------------------------

function sameValue(a, b) {
  return Math.abs(a - b) < 1e-9;
}

function buildChoices(rng, answer, unit, rawDistractors) {
  const seen = [round2(answer)];
  const candidates = [];

  const tryAdd = (value) => {
    if (!Number.isFinite(value)) return;
    const rounded = round2(value);
    if (rounded <= 0 && answer > 0) return; // no impossible negatives or zeroes as options
    if (seen.some((v) => sameValue(v, rounded))) return;
    seen.push(rounded);
    candidates.push(rounded);
  };

  rawDistractors.forEach(tryAdd);

  // Templates give three wrong answers, but two can collide. Top up with small
  // nudges of the right answer until there are three usable distractors.
  const nudges = [0.9, 1.1, 1.25, 0.8, 1.5, 0.75];
  for (const factor of nudges) {
    if (candidates.length >= 3) break;
    tryAdd(answer * factor);
  }
  for (let offset = 1; candidates.length < 3 && offset < 40; offset += 1) {
    tryAdd(answer + offset);
    tryAdd(answer - offset);
  }

  const chosen = candidates.slice(0, 3);
  const choices = chosen.map((value) => ({ text: formatWithUnit(value, unit), correct: false }));
  choices.push({ text: formatWithUnit(answer, unit), correct: true });

  // Fisher-Yates, so the right answer is not always in the same slot.
  for (let i = choices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

// Build one question from a named template. Used by the tests so they can
// check the options a specific template produces.
export function generateFromTemplate(templateId, rng) {
  const template = templates.find((t) => t.id === templateId);
  if (!template) throw new Error('unknown template: ' + templateId);
  return build(template, rng);
}

function build(template, rng) {
  const built = template.generate(rng);
  const choices = buildChoices(rng, round2(built.answer), built.unit, built.distractors);
  const answerText = formatWithUnit(built.answer, built.unit);
  return {
    templateId: template.id,
    topic: template.topic,
    topicLabel: TOPIC_LABEL[template.topic],
    prompt: built.prompt,
    choices,
    answerText,
    answerValue: round2(built.answer),
    steps: built.steps.concat(['Answer: ' + answerText]),
    params: built.params
  };
}

export function generateQuestion(rng, selectedTopics) {
  const allowed = templates.filter((t) => !selectedTopics || selectedTopics.includes(t.topic));
  const pool = allowed.length ? allowed : templates;
  return build(pick(rng, pool), rng);
}
