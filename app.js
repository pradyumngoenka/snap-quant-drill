// Screen logic for the drill. All the maths lives in generator.js.
import { TOPICS, createRng, generateQuestion } from './generator.js';

const STORAGE_KEY = 'snap-quant-drill:topics';

const chipsEl = document.getElementById('topic-chips');
const hintEl = document.getElementById('topic-hint');
const promptEl = document.getElementById('question-prompt');
const topicEl = document.getElementById('question-topic');
const optionsEl = document.getElementById('options');
const feedbackEl = document.getElementById('feedback');
const solutionEl = document.getElementById('solution');
const solutionStepsEl = document.getElementById('solution-steps');
const nextButton = document.getElementById('next-button');
const resetButton = document.getElementById('reset-score');
const attemptedEl = document.getElementById('score-attempted');
const correctEl = document.getElementById('score-correct');
const accuracyEl = document.getElementById('score-accuracy');

const rng = createRng((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);

let selectedTopics = loadTopics();
let current = null;
let answered = false;
let attempted = 0;
let correct = 0;

function loadTopics() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) {
      const valid = saved.filter((id) => TOPICS.some((t) => t.id === id));
      if (valid.length) return new Set(valid);
    }
  } catch (error) {
    // Storage can be blocked or hold junk; fall back to every topic.
  }
  return new Set(TOPICS.map((t) => t.id));
}

function saveTopics() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...selectedTopics]));
  } catch (error) {
    // Not worth telling the user about; the drill still works without saving.
  }
}

function renderTopics() {
  chipsEl.replaceChildren(
    ...TOPICS.map((topic) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = topic.label;
      button.setAttribute('aria-pressed', String(selectedTopics.has(topic.id)));
      button.addEventListener('click', () => {
        if (selectedTopics.has(topic.id)) selectedTopics.delete(topic.id);
        else selectedTopics.add(topic.id);
        saveTopics();
        renderTopics();
        syncNextButton();
      });
      return button;
    })
  );
}

function syncNextButton() {
  const none = selectedTopics.size === 0;
  hintEl.hidden = !none;
  nextButton.disabled = none;
}

function renderScore() {
  attemptedEl.textContent = String(attempted);
  correctEl.textContent = String(correct);
  accuracyEl.textContent = attempted ? Math.round((correct / attempted) * 100) + '%' : '\u2013';
}

function showQuestion() {
  if (selectedTopics.size === 0) return;
  current = generateQuestion(rng, [...selectedTopics]);
  answered = false;

  topicEl.textContent = current.topicLabel;
  promptEl.textContent = current.prompt;
  feedbackEl.hidden = true;
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  solutionEl.hidden = true;
  solutionStepsEl.replaceChildren();

  optionsEl.replaceChildren(
    ...current.choices.map((choice, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option';
      button.dataset.index = String(index);

      const letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = String.fromCharCode(65 + index);

      const text = document.createElement('span');
      text.className = 'text';
      text.textContent = choice.text;

      button.append(letter, text);
      button.addEventListener('click', () => answer(index));
      return button;
    })
  );

  syncNextButton();
  const panelTop = document.getElementById('question-panel').getBoundingClientRect().top;
  if (panelTop < 0) {
    document.getElementById('question-panel').scrollIntoView({ block: 'start' });
  }
}

function answer(index) {
  if (answered || !current) return;
  answered = true;

  const chosen = current.choices[index];
  attempted += 1;
  if (chosen.correct) correct += 1;
  renderScore();

  const buttons = [...optionsEl.querySelectorAll('.option')];
  buttons.forEach((button, buttonIndex) => {
    const choice = current.choices[buttonIndex];
    button.disabled = true;
    if (choice.correct) button.classList.add('correct');
    else if (buttonIndex === index) button.classList.add('wrong');
  });

  feedbackEl.hidden = false;
  feedbackEl.textContent = chosen.correct
    ? 'Correct. Answer: ' + current.answerText
    : 'Not quite. Correct answer: ' + current.answerText;
  feedbackEl.className = 'feedback ' + (chosen.correct ? 'good' : 'bad');

  solutionStepsEl.replaceChildren(
    ...current.steps.map((step) => {
      const item = document.createElement('li');
      item.textContent = step;
      return item;
    })
  );
  solutionEl.hidden = false;

  nextButton.textContent = 'Next question';
  nextButton.focus({ preventScroll: true });
}

nextButton.addEventListener('click', () => {
  showQuestion();
  promptEl.scrollIntoView({ block: 'nearest' });
});

resetButton.addEventListener('click', () => {
  attempted = 0;
  correct = 0;
  renderScore();
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;

  if (!answered && /^[1-4]$/.test(event.key)) {
    const index = Number(event.key) - 1;
    if (current && index < current.choices.length) {
      event.preventDefault();
      answer(index);
    }
    return;
  }
  if (answered && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    showQuestion();
  }
});

renderTopics();
renderScore();
syncNextButton();
showQuestion();
document.body.dataset.appReady = 'true';
