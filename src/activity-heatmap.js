/* Activity Heatmap d3js v5+ */
import * as d3 from 'd3';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import advancedFormat from 'dayjs/plugin/advancedFormat';

dayjs.extend(isoWeek);
dayjs.extend(weekOfYear);
dayjs.extend(advancedFormat);

export class ActivityHeatmap {

  constructor(data, profile = 'yearly', options = {}) {
    this.data = data;
    this.profile = profile;
    this._initOptions(options);
  }

  render(svg = null, left = 0, top = 0) {
    this.init();

    if (!svg) svg = this.svg();

    const chart = svg.append('g');
    if (left !== 0 || top !== 0) chart.attr("transform", `translate(${left}, ${top})`);

    if (this.options.frame) this.renderFrame(chart);
    if (this.options.debug) this.renderBlueprints(chart);
    this.renderHeatmap(chart);
    if (this.options.histogram) this.renderHistogram(chart);

    return chart;
  }

  renderHeatmap(chart) {
    const { width: w, height: h, left: l, top: t } = this.geometry.heatmap.box;
    const tsw = this.geometry.square.width + this.geometry.square.padding;
    const tsh = this.geometry.square.height + this.geometry.square.padding;

    const color = d3.scaleLinear()
      .range(this.options.colors.scale)
      .domain(this.heatmap.scale);

    const heatmap = chart.append('g')
      .attr('class', 'heatmap');

    const cells = heatmap.selectAll('.cell')
      .data(this.heatmap.data);

    const enterSelection = cells.enter().append('rect')
      .attr('class', 'cell')
      .attr('width', this.geometry.square.width)
      .attr('height', this.geometry.square.height)
      .attr('fill', d => color(d.value))
      .attr('x', d => d.ci * tsw + l)
      .attr('y', d => d.ri * tsh + t);

    if (this.options.tooltip) {
      enterSelection.merge(cells).on('mouseover', (event, d) => {
        this.tooltip = d3.select(this.options.selector)
          .append('div')
          .attr('class', 'heatmap-tooltip')
          .html(this.tooltipHTML(d.value, dayjs(d.date).format(this.options.tooltip.heatmap)))
          .style('left', ((d.ci * tsw + l + this.geometry.tooltip.left) + 'px'))
          .style('top', ((d.ri * tsh + t + this.geometry.tooltip.top) + 'px'));
      })
      .on('mouseout', () => {
        this.tooltip?.remove();
      });
    }
    cells.exit().remove();

    if (this.options.legend) {
      this.renderLegend(
          chart,
          this.heatmap.scale,
          this.geometry.heatmap.legend);
    }
    if (this.options.labels.cols) this.renderColsLabels(chart);
    if (this.options.labels.rows) this.renderRowsLabels(chart);
  }

  renderHistogram(chart) {
    const { width: w, height: h, left: l, top: t } = this.geometry.histogram.box;
    const tsw = this.geometry.square.width + this.geometry.square.padding;

    const color = d3.scaleLinear()
      .range(this.options.colors.scale)
      .domain(this.histogram.scale);

    const histogram = chart.append('g')
      .attr('class', 'histogram');

    const bars = histogram.selectAll('.bar')
      .data(this.histogram.data);

    const fh = d => Math.abs(this.histogram.scale[1] - this.histogram.scale[0]) ? h * Math.abs(d.value - this.histogram.scale[0]) / Math.abs(this.histogram.scale[1] - this.histogram.scale[0]) : 0;
    const enterSelection = bars.enter().append('rect')
      .attr('class', 'bar')
      .attr('width', this.geometry.square.width)
      .attr('height', fh)
      .attr('fill', d => color(d.value))
      .attr('x', d => d.i * tsw + l)
      .attr('y', d => h + t - fh(d));

    if (this.options.tooltip) {
      enterSelection.merge(bars).on('mouseover', (event, d) => {
        this.tooltip = d3.select(this.options.selector)
          .append('div')
          .attr('class', 'heatmap-tooltip')
          .html(this.tooltipHTML(d.value, dayjs(d.date).format(this.options.tooltip.histogram)))
          .style('left', ((d.i * tsw + l + this.geometry.tooltip.left) + 'px'))
          .style('top', ((t + this.geometry.tooltip.top) + 'px'));
      })
      .on('mouseout', () => {
        this.tooltip?.remove();
      });
    }
    bars.exit().remove();

    if (this.options.legend) {
      this.renderLegend(
          chart,
          this.histogram.scale,
          this.geometry.histogram.legend);
    }
  }


  renderLegend(chart, scale, geometry) {
    const { width: w, height: h, left: l, top: t } = geometry.box;
    const color = d3.scaleLinear()
      .range(this.options.colors.scale)
      .domain(scale);

    const colorScale = this.linearRange(scale[1], scale[0], h);
    const legend = chart.append('g');
    legend
      .attr('class', 'legend');

    legend.selectAll('.legend-step')
        .data(colorScale)
        .enter().append('rect')
          .attr('class', 'legend-step')
          .attr('width', geometry.width)
          .attr('height', 1)
          .attr('x', l)
          .attr('y', (d, i) => i + t)
          .attr('fill', d => color(d));

    legend.append('text')
      .attr('class', 'high')
      .attr('font-size', this.options.fontSize)
      .attr('x', l + geometry.width + geometry.label.padding)
      .attr('y', this.options.fontSize + t)
      .text(scale[1]);

    legend.append('text')
      .attr('class', 'high')
      .attr('font-size', this.options.fontSize)
      .attr('x', l + geometry.width + geometry.label.padding)
      .attr('y', h + t)
      .text(scale[0]);

  }

  renderColsLabels(chart) {
    const { width: w, height: h, left: l, top: t } = this.geometry.labels.cols.box;

    const colsLabels = chart.append('g');
    colsLabels
      .attr('class', 'cols-labels');

    const cols = this.prepareLabelsSpecs(this.options.labels.cols, 'cols');
    const colsData = this.prepareLabelsData(cols);

    const enter = colsLabels.selectAll('.col-label')
      .data(colsData)
      .enter();

    if (cols.separator) {
      let y2 = t + h;
      if (this.options.histogram) {
        y2 = this.geometry.histogram.box.top + this.geometry.histogram.box.height;
      }
      const fx = d => w * d.i / cols.length + l;
      enter.append("line")
        .style("stroke", cols.separator.color)
        .style("stroke-width", cols.separator.thickness)
        .attr("x1", fx)
        .attr("y1", this.geometry.heatmap.box.top)
        .attr("x2", fx)
        .attr("y2", y2);
    }

    enter.append('text')
        .attr('class', 'col-label')
        .attr('font-size', this.options.fontSize)
        .attr('height', h)
        .attr('x', d => w * d.i / cols.length + l + (cols.separator ? 1 : 0))
        .attr('y', t + h)
        .text(cols.label);

  }

  renderRowsLabels(chart) {
    const { width: w, height: h, left: l, top: t } = this.geometry.labels.rows.box;

    const rowsLabels = chart.append('g');
    rowsLabels
      .attr('class', 'rows-labels');

    const rows = this.prepareLabelsSpecs(this.options.labels.rows, 'rows');
    const rowsData = this.prepareLabelsData(rows);

    const enter = rowsLabels.selectAll('.row-label')
      .data(rowsData)
      .enter();

    if (rows.separator) {
      const fy = d => h * d.i / rows.length + t;
      enter.append("line")
        .style("stroke", rows.separator.color)
        .style("stroke-width", rows.separator.thickness)
        .attr("x1", l)
        .attr("y1", fy)
        .attr("x2", this.geometry.heatmap.box.left)
        .attr("y2", fy);
    }

    enter.append('text')
      .attr('class', 'row-label')
      .attr('text-anchor', 'end')
      .attr('font-size', this.options.fontSize)
      .attr('width', this.geometry.labels.rows.label.width)
      .attr('height', h / rows.length)
      .attr('x', l + this.geometry.labels.rows.label.width)
      .attr('y', d => h * d.i / rows.length + t + this.geometry.square.height)
      .text(d => d.label);
  }

  renderFrame(chart) {
    chart.append('rect')
      .style("stroke", this.options.colors.frame)
      .style("fill-opacity", "0.0")
      .style("stroke-width", "1")
      .attr('width', this.geometry.width)
      .attr('height', this.geometry.height)
      .attr('x', 0)
      .attr('y', 0);
  }

  renderBlueprints(chart) {
    const blueprints = chart.append('g')
      .attr('class', 'blueprints')
      .style("stroke", "blue")
      .style("stroke-opacity", "0.5")
      .style("fill-opacity", "0.0")
      .style("stroke-width", "2")
      .style("stroke-dasharray", "5,5");

    blueprints.append('rect')
      .attr('width', this.geometry.width)
      .attr('height', this.geometry.height)
      .attr('x', 0)
      .attr('y', 0);

    blueprints.append('rect')
    .attr('width', this.geometry.heatmap.box.width)
    .attr('height', this.geometry.heatmap.box.height)
    .attr('x', this.geometry.heatmap.box.left)
    .attr('y', this.geometry.heatmap.box.top);

    if (this.options.histogram) {
      blueprints.append('rect')
        .attr('width', this.geometry.histogram.box.width)
        .attr('height', this.geometry.histogram.box.height)
        .attr('x', this.geometry.histogram.box.left)
        .attr('y', this.geometry.histogram.box.top);
    }
    if (this.options.legend) {
      blueprints.append('rect')
        .attr('width', this.geometry.heatmap.legend.box.width)
        .attr('height', this.geometry.heatmap.legend.box.height)
        .attr('x', this.geometry.heatmap.legend.box.left)
        .attr('y', this.geometry.heatmap.legend.box.top);
      if (this.options.histogram) {
        blueprints.append('rect')
        .attr('width', this.geometry.histogram.legend.box.width)
        .attr('height', this.geometry.histogram.legend.box.height)
        .attr('x', this.geometry.histogram.legend.box.left)
        .attr('y', this.geometry.histogram.legend.box.top);
      }
    }
    if (this.options.labels.cols) {
      blueprints.append('rect')
        .attr('width', this.geometry.labels.cols.box.width)
        .attr('height', this.geometry.labels.cols.box.height)
        .attr('x', this.geometry.labels.cols.box.left)
        .attr('y', this.geometry.labels.cols.box.top);
    }
    if (this.options.labels.rows) {
      blueprints.append('rect')
        .attr('width', this.geometry.labels.rows.box.width)
        .attr('height', this.geometry.labels.rows.box.height)
        .attr('x', this.geometry.labels.rows.box.left)
        .attr('y', this.geometry.labels.rows.box.top);
    }
  }

  svg() {
    d3.select(this.options.selector).selectAll('svg.activity-heatmap').remove();

    const svg = d3.select(this.options.selector)
      .style('position', 'relative')
      .append('svg')
      .attr('class', 'activity-heatmap')
      .attr('width', this.geometry.width)
      .attr('height', this.geometry.height);

    return svg;
  }

  tooltipHTML(value, tag = null) {
    if (!tag) tag = '';
    return `<span><strong>${value}</strong> ${tag}</span>`;
  }

  timeRange(from, to, granularity) {
    switch (granularity) {
      case 'year':
        return d3.timeYears(from, to);
      case 'month':
        return d3.timeMonths(from, to);
      case 'week':
        return d3.timeWeeks(from, to);
      case 'day':
        return d3.timeDays(from, to);
      case 'hour':
        return d3.timeHours(from, to);
    }
  }

  fullHeatmapStruct(item) {
    item = Object.assign(item, this.options.struct(item));
    if (item.ci == null) item.ci = this.heatmap.cols.findIndex(x => x.valueOf() === item.col.valueOf());
    if (item.col == null) item.col = this.heatmap.cols[item.ci];
    if (item.ri == null) item.ri = this.heatmap.rows.findIndex(x => x.valueOf() === item.row.valueOf());
    if (item.row == null) item.row = this.heatmap.rows[item.ri];
    return item;
  }

  init() {
    this.initOptions();
    this.initHeatmap();
    if (this.options.histogram) this.initHistogram();
    this.initGeometry();
  }

  initOptions() {
    if (!this.options.period.from && !this.options.period.to) {
      this.options.period.to = dayjs().toDate();
    }
    if (!Array.isArray(this.options.period.range)) {
      this.options.period.range = [this.options.period.range, 'days'];
    }

    // Align period.to first before calculating period.from
    // This ensures consistent period calculation regardless of current time
    if (this.options.period.to) {
      this.options.period.to = dayjs(this.options.period.to).endOf(this.options.period.granularity.col).endOf(this.options.period.granularity.cell).toDate();
    }

    if (!this.options.period.from) {
      // Calculate from aligned period.to to avoid hour offset creating extra days
      this.options.period.from = dayjs(this.options.period.to).subtract(...this.options.period.range).toDate();
    }
    if (!this.options.period.to) {
      this.options.period.to = dayjs(this.options.period.from).add(...this.options.period.range).toDate();
      this.options.period.to = dayjs(this.options.period.to).endOf(this.options.period.granularity.col).endOf(this.options.period.granularity.cell).toDate();
    }

    this.options.period.from = dayjs(this.options.period.from).startOf(this.options.period.granularity.col).startOf(this.options.period.granularity.cell).toDate();

    if (this.options.debug) console.log(this.options);
  }

  initGeometry() {
    this.geometry = this.options.geometry;

    if (!isNaN(this.geometry.margin)) {
      const margin = this.geometry.margin;
      this.geometry.margin = {
          top: margin,
          bottom: margin,
          left: margin,
          right: margin,
      };
    }

    if (!this.geometry.heatmap.box.width) {
      this.geometry.heatmap.box.width = this.heatmap.cols.length * (this.geometry.square.width + this.geometry.square.padding) - this.geometry.square.padding;
    }
    if (!this.geometry.heatmap.box.height) {
      this.geometry.heatmap.box.height = this.heatmap.rows.length * (this.geometry.square.height + this.geometry.square.padding) - this.geometry.square.padding;
    }

    if (this.options.histogram) {
      this.geometry.histogram.box.width = this.geometry.heatmap.box.width;
    }

    if (this.options.legend) {
      this.geometry.heatmap.legend.width = this.geometry.square.width;
      this.geometry.heatmap.legend.box.width = this.geometry.heatmap.legend.width + this.geometry.heatmap.legend.box.padding + this.geometry.heatmap.legend.label.width;
      this.geometry.heatmap.legend.box.height = this.geometry.heatmap.box.height;
      if (this.options.histogram) {
        this.geometry.histogram.legend.width = this.geometry.square.width;
        this.geometry.histogram.legend.box.width = this.geometry.histogram.legend.width + this.geometry.histogram.legend.box.padding + this.geometry.histogram.legend.label.width;
        this.geometry.histogram.legend.box.height = this.geometry.histogram.box.height;
      }
    }

    if (this.options.labels.cols) {
      this.geometry.labels.cols.box.width = this.geometry.heatmap.box.width;
      this.geometry.labels.cols.box.height = this.geometry.labels.cols.label.height;
    }
    if (this.options.labels.rows) {
      this.geometry.labels.rows.box.width = this.geometry.labels.rows.label.width;
      this.geometry.labels.rows.box.height = this.geometry.heatmap.box.height;
    }

    this.geometry.heatmap.box.left = this.geometry.margin.left;
    this.geometry.heatmap.box.top = this.geometry.margin.top;
    let h = this.geometry.heatmap.box.top + this.geometry.heatmap.box.height;

    if (this.options.labels.rows) this.geometry.heatmap.box.left += this.geometry.labels.rows.box.width + this.geometry.labels.rows.box.padding;

    if (this.options.labels.cols) {
      this.geometry.labels.cols.box.left = this.geometry.heatmap.box.left;
      this.geometry.labels.cols.box.top = h + this.geometry.labels.cols.box.padding;
      h += this.geometry.labels.cols.box.padding + this.geometry.labels.cols.box.height;
    }
    if (this.options.labels.rows) {
      this.geometry.labels.rows.box.left = this.geometry.margin.left;
      this.geometry.labels.rows.box.top = this.geometry.heatmap.box.top;
    }

    if (this.options.histogram) {
      this.geometry.histogram.box.left = this.geometry.heatmap.box.left;
      this.geometry.histogram.box.top = h + this.geometry.histogram.box.padding;
      h += this.geometry.histogram.box.padding + this.geometry.histogram.box.height;
    }

    if (this.options.legend) {
      this.geometry.heatmap.legend.box.left = this.geometry.heatmap.box.left + this.geometry.heatmap.box.width + this.geometry.heatmap.legend.box.padding;
      this.geometry.heatmap.legend.box.top = this.geometry.heatmap.box.top;
      if (this.options.histogram) {
        this.geometry.histogram.legend.box.left = this.geometry.histogram.box.left + this.geometry.histogram.box.width + this.geometry.histogram.legend.box.padding;
        this.geometry.histogram.legend.box.top = this.geometry.histogram.box.top;
      }
    }

    if (!this.geometry.width) {
      this.geometry.width = this.geometry.heatmap.box.width + this.geometry.margin.left + this.geometry.margin.right;
      if (this.options.labels.rows) this.geometry.width += this.geometry.labels.rows.box.width + this.geometry.labels.rows.box.padding;
      if (this.options.legend) {
        let w = this.geometry.heatmap.legend.box.width + this.geometry.heatmap.legend.box.padding;
        if (this.options.histogram) {
          w = Math.max(w, this.geometry.histogram.legend.box.width + this.geometry.histogram.legend.box.padding);
        }
        this.geometry.width += w;
      }
    }

    if (!this.geometry.height) {
      this.geometry.height = this.geometry.heatmap.box.height + this.geometry.margin.top + this.geometry.margin.bottom;
      if (this.options.labels.cols) this.geometry.height += this.geometry.labels.cols.box.height + this.geometry.labels.cols.box.padding;
      if (this.options.histogram) this.geometry.height += this.geometry.histogram.box.height + this.geometry.histogram.box.padding;
    }

    if (this.options.debug) console.log(this.geometry);
  }

  initHeatmap() {
    this.heatmap = {
        cols: typeof this.options.cols === 'function' ? this.options.cols() : this.options.cols,
        rows: typeof this.options.rows === 'function' ? this.options.rows() : this.options.rows,
    };

    this.heatmap.ciri2i = (ci, ri) => ri * this.heatmap.cols.length + ci;
    this.heatmap.d2i = d => {
      if (d.i != null) return d.i;
      let ci = d.ci;
      if (ci == null) ci = this.heatmap.cols.findIndex(x => x.valueOf() === d.col.valueOf());
      let ri = d.ri;
      if (ri == null) ri = this.heatmap.rows.findIndex(x => x.valueOf() === d.row.valueOf());
      if (ci >= 0 && ri >= 0) return this.heatmap.ciri2i(ci, ri);
      return -1;
    };

    this.heatmap.data = this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.cell)
      .map((item, i) => this.fullHeatmapStruct({
        date: item,
        value: 0,
        i,
      }));

    this.data.forEach(item => {
      const d = this.options.struct(item);
      const i = this.heatmap.d2i(d);
      if (this.heatmap.data[i]) {
        this.heatmap.data[i].value += d.value;
      }
    });

    this.heatmap.scale = [...this.options.scale];
    if (this.heatmap.scale[0] == null) this.heatmap.scale[0] = d3.min(this.heatmap.data, d => d.value);
    if (this.heatmap.scale[1] == null) this.heatmap.scale[1] = d3.max(this.heatmap.data, d => d.value);

    if (this.options.debug) console.log(this.heatmap);
  }

  initHistogram() {
    this.histogram = {};

    this.histogram.data = this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.col)
      .map((item, i) => ({
        date: item,
        value: 0,
        i,
      }));

    this.heatmap.data.forEach(item => {
      this.histogram.data[item.ci].value += item.value;
    });

    this.histogram.scale = [...this.options.scale];
    if (this.histogram.scale[0] == null) this.histogram.scale[0] = d3.min(this.histogram.data, d => d.value);
    if (this.histogram.scale[1] == null) this.histogram.scale[1] = d3.max(this.histogram.data, d => d.value);
  }

  _initOptions(options) {
    if (typeof options === 'string' || options instanceof String) {
      options = {selector: options};
    }

    const defaults = {
        debug: false,
        selector: null,
        legend: true,
        histogram: true,
        frame: true,
        geometry: {
          width: null,
          height: null,
          heatmap: {
            box: {},
            legend: {
              box: {padding: 5},
              label: {padding: 5, width: 20}
            },
          },
          histogram: {
            box: {padding: 10, height: 50},
            legend: {
              box: {padding: 5},
              label: {padding: 5, width: 20}
            },
          },
          square: {
            width: 11,
            height: 11,
            padding: 2,
          },
          tooltip: {
            left: 0,
            top: -30,
          },
          labels: {
            cols: {
              box: {padding: 5},
              label: {
                width: 20,
                height: 10,
              },
            },
            rows: {
              box: {padding: 5},
              label: {
                width: 20,
                height: 10,
              },
            },
          },
          margin: 10,
        },
        period: {
          from: null,
          to: null,
          range: null,
          granularity: {
            cell: null,
            col: null,
          }
        },
        scale: [null, null],
        colors: {
          separator: '#AAAAAA',
          frame: '#AAAAAA',
          scale: ['#D8E6E7', '#218380'],
        },
        struct: () => ({}),
        cols: null,
        rows: null,
        labels: {
          cols: null,
          rows: null,
        },
        fontSize: 10,
    };

    switch (this.profile) {

      case 'yearly':
        defaults.tooltip = { heatmap: 'ddd, MMM Do YYYY', histogram: '[Week] w YYYY'};
        defaults.period.range = [1, 'year'];
        defaults.period.granularity.cell = 'day';
        defaults.period.granularity.col = 'week';
        defaults.struct = item => ({
          i: +dayjs(item.date).diff(dayjs(this.options.period.from), this.options.period.granularity.cell),
          col: dayjs(item.date).startOf(this.options.period.granularity.col).startOf(this.options.period.granularity.cell).toDate(),
          ri: +item.date.getDay(),
          value: item.value,
        });
        defaults.cols = () => this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.col);
        defaults.rows = ['Sn', 'M', 'T', 'We', 'Th', 'F', 'S'];
        defaults.labels = {
          cols: {
            granularity: 'week',
            label: d => dayjs(d.date).endOf('week').format('MMM'),
            display: d => dayjs(d.date).endOf('week').isSame(dayjs(d.date).endOf('week').startOf('month'), 'week'),
            separator: true,
          },
          rows: true,
        };
        break;

      case 'monthly':
        defaults.tooltip = { heatmap: 'YYYY-MM-DD hh:mm', histogram: 'ddd, MMM Do YYYY' };
        defaults.period.range = [1, 'month'];
        defaults.period.granularity.cell = 'hour';
        defaults.period.granularity.col = 'day';
        defaults.struct = item => ({
          i: +dayjs(item.date).diff(dayjs(this.options.period.from), this.options.period.granularity.cell),
          col: dayjs(item.date).startOf(this.options.period.granularity.col).startOf(this.options.period.granularity.cell).toDate(),
          ri: +item.date.getHours(),
          value: item.value,
        });
        defaults.cols = () => this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.col);
        defaults.rows = [...Array(24).keys()];
        defaults.labels = {
            cols: {
              granularity: 'day',
              label: d => dayjs(d.date).date(),
              display: d => dayjs(d.date).day() === 0,
              separator: true,
            },
            rows: true,
          };
        break;

    }

    options = ActivityHeatmap.mergeDeep(defaults, options);

    this.options = options;
  }

  linearRange(from, to, steps) {
    return Array.from({ length: steps }, (_, i) =>
      from + (to - from) * i / (steps - 1)
    );
  }

  prepareLabelsSpecs(specs, who) {
    if (specs === true) {
      specs = {who};
      switch (who) {
      case 'rows':
        specs.data = this.heatmap.rows;
        break;
      case 'cols':
        specs.data = this.heatmap.cols;
        break;
      }
    } else if (Array.isArray(specs)) {
      const data = specs;
      specs = {who, data};
    } else {
      specs.who = who;
    }
    if (specs.separator) {
      if (specs.separator === true) specs.separator = {};
      specs.separator.color = specs.separator.color ?? this.options.colors.separator;
      specs.separator.thickness = specs.separator.thickness ?? 1;
    }
    return specs;
  }

  prepareLabelsData(specs) {
    let data;

    if (specs.granularity) {
      data = this.timeRange(this.options.period.from, this.options.period.to, specs.granularity)
        .map((item, i) => ({
          date: item,
          i,
        }));
    } else if (specs.data) {
      data = specs.data.map((item, i) => ({
        label: item,
        i,
      }));
    }
    specs.length = data.length;

    if (specs.display) {
      data = data.filter(item => specs.display(item));
    }

    return data;
  }

  static mergeDeep(...objects) {
    const isObject = obj => obj && typeof obj === 'object';

    return objects.reduce((prev, obj) => {
      Object.keys(obj).forEach(key => {
        const pVal = prev[key];
        const oVal = obj[key];

        if (Array.isArray(pVal) && Array.isArray(oVal)) {
          prev[key] = oVal;
        }
        else if (isObject(pVal) && isObject(oVal)) {
          prev[key] = ActivityHeatmap.mergeDeep(pVal, oVal);
        }
        else {
          prev[key] = oVal;
        }
      });

      return prev;
    }, {});
  }
}

// For UMD/IIFE builds - expose to window
if (typeof window !== 'undefined') {
  window.ActivityHeatmap = ActivityHeatmap;
}
