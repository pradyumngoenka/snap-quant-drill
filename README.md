# SNAP Quant Drill

A practice generator for SNAP-pattern quantitative aptitude questions. Open the page, pick the
topics you want, answer a question with four options, and read the worked solution. Every
question is generated in your browser from a template, so the same pattern comes back with
different numbers each time.

Live: https://pradyumngoenka.github.io/snap-quant-drill/

## Why it exists

Quant practice usually means working through a fixed question bank, and after two passes you
start remembering answers instead of methods. This generates questions on demand: pick time and
work and you get a new pair of workers and a new answer each time, with the arithmetic shown.
It also runs the wrong answers on purpose. The options include the mistakes people actually
make, such as averaging two speeds arithmetically instead of using the harmonic mean, or taking
profit as a percentage of the selling price.

## What is in it

- 11 question templates: percentage change, profit and loss, partnership shares, time and work,
  average speed over equal distances, average after replacing a value, difference between
  compound and simple interest for two years, adding water to a mixture, choosing a committee,
  area change from a radius change, and the next term of a series.
- Four options per question with exactly one correct answer. The three wrong ones come from
  common mistakes, so a careless method usually lands on a real option.
- A worked solution in numbered steps after each answer, ending on the answer itself.
- A session score (attempted, correct, accuracy) and a topic filter that remembers your choice.
- Keyboard support: 1 to 4 answers, Enter loads the next question.

## Running it locally

Plain HTML, CSS and ES modules. No build step, no dependencies, no network calls.

Browsers block JavaScript modules on `file://` pages, so serve the folder instead of
double-clicking the file:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. GitHub Pages serves the same files.

## Tests

```
node generator.test.mjs
```

The test file recomputes every template's answer from the numbers the template used, with a
formula written separately from the template, 3000 times per template. It also checks that each
generated question has four distinct options, exactly one correct answer, no broken text, and a
worked solution whose last line matches the marked answer. It exits non-zero on any failure.

## What it does not do

- No data interpretation sets, charts or caselets.
- No verbal, analytical reasoning or general awareness sections. This covers quantitative
  aptitude only.
- No timer, no full mock-test mode, no adaptive difficulty.
- No score history between visits. The score lives in the page and resets on reload; only the
  topic choice is stored in your browser.
- Not affiliated with Symbiosis International University or SNAP. The templates are written to
  resemble the quantitative questions in the SNAP pattern. They are not past papers, and the
  numbers are invented by the generator.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page |
| `styles.css` | Styles, mobile first |
| `app.js` | Screen logic: rendering, scoring, keyboard |
| `generator.js` | Question templates and the maths |
| `generator.test.mjs` | Independent checks for every template |
| `package.json` | Only there so `node` treats the files as ES modules |

## Attribution

Built by Pradyumna Goenka with AI assistance.
