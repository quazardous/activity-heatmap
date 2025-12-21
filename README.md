# Activity Heatmap

[![Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://quazardous.github.io/activity-heatmap/)

A [D3.js](https://d3js.org/) heatmap visualization for time series data, similar to GitHub's contribution graph.

Inspired by [DKirwan's Calendar Heatmap](https://github.com/DKirwan/calendar-heatmap).

## Demo

[Live Demo](https://quazardous.github.io/activity-heatmap/)

## Screenshots

**Yearly profile**

![Yearly heatmap](yearly.png)

**Monthly profile**

![Monthly heatmap](monthly.png)

## Features

- Heatmap with customizable color scales
- Histogram view
- Labels and scales
- Flexible time granularity (yearly, monthly, or custom)
- ES6 module support
- Fully localizable (uses day.js formatting)

## Installation

### npm

```bash
npm install activity-heatmap
```

### CDN (Standalone)

```html
<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>
<script src="https://cdn.jsdelivr.net/npm/dayjs@1"></script>
<script src="https://cdn.jsdelivr.net/npm/activity-heatmap/dist/activity-heatmap.standalone.iife.js"></script>
```

## Usage

### ES6 Modules

```javascript
import * as d3 from 'd3';
import { ActivityHeatmap } from 'activity-heatmap';

const data = await d3.json('data.json');
data.forEach(d => {
  d.date = new Date(d.timestamp);
  d.value = +d.value;
});

const map = new ActivityHeatmap(data, 'yearly', '#my-heatmap');
map.render();
```

### Script Tag (Standalone)

```html
<div id="my-heatmap"></div>
<script>
  d3.json('data.json').then(data => {
    data.forEach(d => {
      d.date = new Date(d.timestamp);
      d.value = +d.value;
    });

    const map = new ActivityHeatmap(data, 'yearly', '#my-heatmap');
    map.render();
  });
</script>
```

### Tooltip Styles

Add CSS for tooltips:

```css
.heatmap-tooltip {
  position: absolute;
  z-index: 9999;
  padding: 5px 9px;
  color: #fff;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.85);
  border-radius: 3px;
  text-align: center;
  pointer-events: none;
}
```

## Options

The constructor accepts three arguments:
1. `data` - Array of data points with `date` and `value` properties
2. `profile` - Profile name (`'yearly'` or `'monthly'`)
3. `options` - Options object or CSS selector string

```javascript
const options = {
  selector: '#my-heatmap',
  debug: false,
  legend: true,
  histogram: true,
  frame: true,
  colors: {
    separator: '#AAAAAA',
    frame: '#AAAAAA',
    scale: ['#D8E6E7', '#218380']
  }
};

const map = new ActivityHeatmap(data, 'yearly', options);

// Override options after instantiation
map.options.period.from = new Date('2020-01-01');

map.render();
```

## Inline Render

The `render()` method can be used with your own SVG element:

```javascript
const mySvg = d3.select('#container').append('svg');
const heatmap = map.render(mySvg, 100, 50); // with x, y offset
```

Returns an SVG group containing the heatmap.

## Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build library
npm run build

# Build demo for GitHub Pages
npm run build:demo
```

## Dependencies

- [D3.js](https://d3js.org/) v5+
- [Day.js](https://day.js.org/)

## License

MIT
