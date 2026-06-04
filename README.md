# Sorting Algorithm Visualizer

An interactive web app that animates 8 classic sorting algorithms in real time. Watch every comparison and swap happen step by step with color-coded bars, live stats, sound, and adjustable speed.

![Sorting Visualizer Screenshot](screenshot.png)

## Features

- **8 algorithms** — Bubble, Insertion, Selection, Merge, Quick, Heap, Shell, Radix Sort
- **Sound** — Web Audio API tones that pitch up/down based on bar height
- **Step-by-step mode** — advance one comparison at a time with the Next Step button
- **4 presets** — Random, Nearly Sorted, Reversed, Few Unique Values
- **Color coding** — blue (unsorted), yellow (comparing), red (swapping), pink (pivot), green (sorted)
- **Live stats** — comparison counter, swap counter, elapsed time
- **Algorithm info card** — time complexity, space complexity, stability, and description

## Algorithms

| Algorithm      | Time Complexity | Space    | Stable |
|----------------|-----------------|----------|--------|
| Bubble Sort    | O(n²)           | O(1)     | Yes    |
| Insertion Sort | O(n²)           | O(1)     | Yes    |
| Selection Sort | O(n²)           | O(1)     | No     |
| Merge Sort     | O(n log n)      | O(n)     | Yes    |
| Quick Sort     | O(n log n)      | O(log n) | No     |
| Heap Sort      | O(n log n)      | O(1)     | No     |
| Shell Sort     | O(n log n)      | O(1)     | No     |
| Radix Sort     | O(nk)           | O(n+k)   | Yes    |

## How to Run

No installation needed — plain HTML, CSS, and JavaScript.

1. Clone this repository
2. Open `index.html` in any modern browser

```bash
git clone https://github.com/LonithaPerera/sorting-visualizer
cd sorting-visualizer
# open index.html in your browser
```

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (Web Audio API, async/await)

## Topics

`javascript` `sorting-algorithms` `algorithm-visualizer` `data-structures` `web-app` `html` `css`
