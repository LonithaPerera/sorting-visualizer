# Sorting Algorithm Visualizer

An interactive web app that animates classic sorting algorithms in real time. Watch how each algorithm works step by step with color-coded bars, live stats, and adjustable speed.

![Sorting Visualizer Screenshot](screenshot.png)

## Features

- **5 algorithms** — Bubble Sort, Insertion Sort, Selection Sort, Merge Sort, Quick Sort
- **Color coding** — blue (unsorted), yellow (comparing), red (swapping), pink (pivot), green (sorted)
- **Live stats** — comparison counter, swap counter, elapsed time
- **Adjustable controls** — array size (10–120 bars) and animation speed (Very Slow → Blazing)
- **Algorithm info card** — time complexity, space complexity, stability, and description for each algorithm
- **Stop mid-sort** — pause any running animation and randomize again

## Algorithms Covered

| Algorithm      | Time Complexity | Space | Stable |
|----------------|----------------|-------|--------|
| Bubble Sort    | O(n²)          | O(1)  | Yes    |
| Insertion Sort | O(n²)          | O(1)  | Yes    |
| Selection Sort | O(n²)          | O(1)  | No     |
| Merge Sort     | O(n log n)     | O(n)  | Yes    |
| Quick Sort     | O(n log n)     | O(log n) | No  |

## How to Run

No installation needed — it's plain HTML, CSS, and JavaScript.

1. Clone or download this repository
2. Open `index.html` in any modern browser

Or serve it locally:
```bash
python -m http.server 3000
# then open http://localhost:3000
```

## Tech Stack

- HTML5
- CSS3 (flexbox, CSS custom transitions)
- Vanilla JavaScript (async/await for animation)

## Topics

`javascript` `sorting-algorithms` `algorithm-visualizer` `data-structures` `web-app` `css` `html`
