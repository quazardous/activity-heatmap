import * as g from "d3";
import l from "dayjs";
import b from "dayjs/plugin/isoWeek";
import f from "dayjs/plugin/weekOfYear";
import u from "dayjs/plugin/advancedFormat";
l.extend(b);
l.extend(f);
l.extend(u);
class c {
  constructor(t, e = "yearly", i = {}) {
    this.data = t, this.profile = e, this._initOptions(i);
  }
  render(t = null, e = 0, i = 0) {
    this.init(), t || (t = this.svg());
    const o = t.append("g");
    return (e !== 0 || i !== 0) && o.attr("transform", `translate(${e}, ${i})`), this.options.frame && this.renderFrame(o), this.options.debug && this.renderBlueprints(o), this.renderHeatmap(o), this.options.histogram && this.renderHistogram(o), o;
  }
  renderHeatmap(t) {
    const { width: e, height: i, left: o, top: h } = this.geometry.heatmap.box, n = this.geometry.square.width + this.geometry.square.padding, s = this.geometry.square.height + this.geometry.square.padding, d = g.scaleLinear().range(this.options.colors.scale).domain(this.heatmap.scale), r = t.append("g").attr("class", "heatmap").selectAll(".cell").data(this.heatmap.data), m = r.enter().append("rect").attr("class", "cell").attr("width", this.geometry.square.width).attr("height", this.geometry.square.height).attr("fill", (a) => d(a.value)).attr("x", (a) => a.ci * n + o).attr("y", (a) => a.ri * s + h);
    this.options.tooltip && m.merge(r).on("mouseover", (a, y) => {
      this.tooltip = g.select(this.options.selector).append("div").attr("class", "heatmap-tooltip").html(this.tooltipHTML(y.value, l(y.date).format(this.options.tooltip.heatmap))).style("left", y.ci * n + o + this.geometry.tooltip.left + "px").style("top", y.ri * s + h + this.geometry.tooltip.top + "px");
    }).on("mouseout", () => {
      var a;
      (a = this.tooltip) == null || a.remove();
    }), r.exit().remove(), this.options.legend && this.renderLegend(
      t,
      this.heatmap.scale,
      this.geometry.heatmap.legend
    ), this.options.labels.cols && this.renderColsLabels(t), this.options.labels.rows && this.renderRowsLabels(t);
  }
  renderHistogram(t) {
    const { width: e, height: i, left: o, top: h } = this.geometry.histogram.box, n = this.geometry.square.width + this.geometry.square.padding, s = g.scaleLinear().range(this.options.colors.scale).domain(this.histogram.scale), p = t.append("g").attr("class", "histogram").selectAll(".bar").data(this.histogram.data), r = (a) => Math.abs(this.histogram.scale[1] - this.histogram.scale[0]) ? i * Math.abs(a.value - this.histogram.scale[0]) / Math.abs(this.histogram.scale[1] - this.histogram.scale[0]) : 0, m = p.enter().append("rect").attr("class", "bar").attr("width", this.geometry.square.width).attr("height", r).attr("fill", (a) => s(a.value)).attr("x", (a) => a.i * n + o).attr("y", (a) => i + h - r(a));
    this.options.tooltip && m.merge(p).on("mouseover", (a, y) => {
      this.tooltip = g.select(this.options.selector).append("div").attr("class", "heatmap-tooltip").html(this.tooltipHTML(y.value, l(y.date).format(this.options.tooltip.histogram))).style("left", y.i * n + o + this.geometry.tooltip.left + "px").style("top", h + this.geometry.tooltip.top + "px");
    }).on("mouseout", () => {
      var a;
      (a = this.tooltip) == null || a.remove();
    }), p.exit().remove(), this.options.legend && this.renderLegend(
      t,
      this.histogram.scale,
      this.geometry.histogram.legend
    );
  }
  renderLegend(t, e, i) {
    const { width: o, height: h, left: n, top: s } = i.box, d = g.scaleLinear().range(this.options.colors.scale).domain(e), p = this.linearRange(e[1], e[0], h), r = t.append("g");
    r.attr("class", "legend"), r.selectAll(".legend-step").data(p).enter().append("rect").attr("class", "legend-step").attr("width", i.width).attr("height", 1).attr("x", n).attr("y", (m, a) => a + s).attr("fill", (m) => d(m)), r.append("text").attr("class", "high").attr("font-size", this.options.fontSize).attr("x", n + i.width + i.label.padding).attr("y", this.options.fontSize + s).text(e[1]), r.append("text").attr("class", "high").attr("font-size", this.options.fontSize).attr("x", n + i.width + i.label.padding).attr("y", h + s).text(e[0]);
  }
  renderColsLabels(t) {
    const { width: e, height: i, left: o, top: h } = this.geometry.labels.cols.box, n = t.append("g");
    n.attr("class", "cols-labels");
    const s = this.prepareLabelsSpecs(this.options.labels.cols, "cols"), d = this.prepareLabelsData(s), p = n.selectAll(".col-label").data(d).enter();
    if (s.separator) {
      let r = h + i;
      this.options.histogram && (r = this.geometry.histogram.box.top + this.geometry.histogram.box.height);
      const m = (a) => e * a.i / s.length + o;
      p.append("line").style("stroke", s.separator.color).style("stroke-width", s.separator.thickness).attr("x1", m).attr("y1", this.geometry.heatmap.box.top).attr("x2", m).attr("y2", r);
    }
    p.append("text").attr("class", "col-label").attr("font-size", this.options.fontSize).attr("height", i).attr("x", (r) => e * r.i / s.length + o + (s.separator ? 1 : 0)).attr("y", h + i).text(s.label);
  }
  renderRowsLabels(t) {
    const { width: e, height: i, left: o, top: h } = this.geometry.labels.rows.box, n = t.append("g");
    n.attr("class", "rows-labels");
    const s = this.prepareLabelsSpecs(this.options.labels.rows, "rows"), d = this.prepareLabelsData(s), p = n.selectAll(".row-label").data(d).enter();
    if (s.separator) {
      const r = (m) => i * m.i / s.length + h;
      p.append("line").style("stroke", s.separator.color).style("stroke-width", s.separator.thickness).attr("x1", o).attr("y1", r).attr("x2", this.geometry.heatmap.box.left).attr("y2", r);
    }
    p.append("text").attr("class", "row-label").attr("text-anchor", "end").attr("font-size", this.options.fontSize).attr("width", this.geometry.labels.rows.label.width).attr("height", i / s.length).attr("x", o + this.geometry.labels.rows.label.width).attr("y", (r) => i * r.i / s.length + h + this.geometry.square.height).text((r) => r.label);
  }
  renderFrame(t) {
    t.append("rect").style("stroke", this.options.colors.frame).style("fill-opacity", "0.0").style("stroke-width", "1").attr("width", this.geometry.width).attr("height", this.geometry.height).attr("x", 0).attr("y", 0);
  }
  renderBlueprints(t) {
    const e = t.append("g").attr("class", "blueprints").style("stroke", "blue").style("stroke-opacity", "0.5").style("fill-opacity", "0.0").style("stroke-width", "2").style("stroke-dasharray", "5,5");
    e.append("rect").attr("width", this.geometry.width).attr("height", this.geometry.height).attr("x", 0).attr("y", 0), e.append("rect").attr("width", this.geometry.heatmap.box.width).attr("height", this.geometry.heatmap.box.height).attr("x", this.geometry.heatmap.box.left).attr("y", this.geometry.heatmap.box.top), this.options.histogram && e.append("rect").attr("width", this.geometry.histogram.box.width).attr("height", this.geometry.histogram.box.height).attr("x", this.geometry.histogram.box.left).attr("y", this.geometry.histogram.box.top), this.options.legend && (e.append("rect").attr("width", this.geometry.heatmap.legend.box.width).attr("height", this.geometry.heatmap.legend.box.height).attr("x", this.geometry.heatmap.legend.box.left).attr("y", this.geometry.heatmap.legend.box.top), this.options.histogram && e.append("rect").attr("width", this.geometry.histogram.legend.box.width).attr("height", this.geometry.histogram.legend.box.height).attr("x", this.geometry.histogram.legend.box.left).attr("y", this.geometry.histogram.legend.box.top)), this.options.labels.cols && e.append("rect").attr("width", this.geometry.labels.cols.box.width).attr("height", this.geometry.labels.cols.box.height).attr("x", this.geometry.labels.cols.box.left).attr("y", this.geometry.labels.cols.box.top), this.options.labels.rows && e.append("rect").attr("width", this.geometry.labels.rows.box.width).attr("height", this.geometry.labels.rows.box.height).attr("x", this.geometry.labels.rows.box.left).attr("y", this.geometry.labels.rows.box.top);
  }
  svg() {
    return g.select(this.options.selector).selectAll("svg.activity-heatmap").remove(), g.select(this.options.selector).style("position", "relative").append("svg").attr("class", "activity-heatmap").attr("width", this.geometry.width).attr("height", this.geometry.height);
  }
  tooltipHTML(t, e = null) {
    return e || (e = ""), `<span><strong>${t}</strong> ${e}</span>`;
  }
  timeRange(t, e, i) {
    switch (i) {
      case "year":
        return g.timeYears(t, e);
      case "month":
        return g.timeMonths(t, e);
      case "week":
        return g.timeWeeks(t, e);
      case "day":
        return g.timeDays(t, e);
      case "hour":
        return g.timeHours(t, e);
    }
  }
  fullHeatmapStruct(t) {
    return t = Object.assign(t, this.options.struct(t)), t.ci == null && (t.ci = this.heatmap.cols.findIndex((e) => e.valueOf() === t.col.valueOf())), t.col == null && (t.col = this.heatmap.cols[t.ci]), t.ri == null && (t.ri = this.heatmap.rows.findIndex((e) => e.valueOf() === t.row.valueOf())), t.row == null && (t.row = this.heatmap.rows[t.ri]), t;
  }
  init() {
    this.initOptions(), this.initHeatmap(), this.options.histogram && this.initHistogram(), this.initGeometry();
  }
  initOptions() {
    !this.options.period.from && !this.options.period.to && (this.options.period.to = l().toDate()), Array.isArray(this.options.period.range) || (this.options.period.range = [this.options.period.range, "days"]), this.options.period.to && (this.options.period.to = l(this.options.period.to).endOf(this.options.period.granularity.col).endOf(this.options.period.granularity.cell).toDate()), this.options.period.from || (this.options.period.from = l(this.options.period.to).subtract(...this.options.period.range).toDate()), this.options.period.to || (this.options.period.to = l(this.options.period.from).add(...this.options.period.range).toDate(), this.options.period.to = l(this.options.period.to).endOf(this.options.period.granularity.col).endOf(this.options.period.granularity.cell).toDate()), this.options.period.from = l(this.options.period.from).startOf(this.options.period.granularity.col).startOf(this.options.period.granularity.cell).toDate(), this.options.debug && console.log(this.options);
  }
  initGeometry() {
    if (this.geometry = this.options.geometry, !isNaN(this.geometry.margin)) {
      const e = this.geometry.margin;
      this.geometry.margin = {
        top: e,
        bottom: e,
        left: e,
        right: e
      };
    }
    this.geometry.heatmap.box.width || (this.geometry.heatmap.box.width = this.heatmap.cols.length * (this.geometry.square.width + this.geometry.square.padding) - this.geometry.square.padding), this.geometry.heatmap.box.height || (this.geometry.heatmap.box.height = this.heatmap.rows.length * (this.geometry.square.height + this.geometry.square.padding) - this.geometry.square.padding), this.options.histogram && (this.geometry.histogram.box.width = this.geometry.heatmap.box.width), this.options.legend && (this.geometry.heatmap.legend.width = this.geometry.square.width, this.geometry.heatmap.legend.box.width = this.geometry.heatmap.legend.width + this.geometry.heatmap.legend.box.padding + this.geometry.heatmap.legend.label.width, this.geometry.heatmap.legend.box.height = this.geometry.heatmap.box.height, this.options.histogram && (this.geometry.histogram.legend.width = this.geometry.square.width, this.geometry.histogram.legend.box.width = this.geometry.histogram.legend.width + this.geometry.histogram.legend.box.padding + this.geometry.histogram.legend.label.width, this.geometry.histogram.legend.box.height = this.geometry.histogram.box.height)), this.options.labels.cols && (this.geometry.labels.cols.box.width = this.geometry.heatmap.box.width, this.geometry.labels.cols.box.height = this.geometry.labels.cols.label.height), this.options.labels.rows && (this.geometry.labels.rows.box.width = this.geometry.labels.rows.label.width, this.geometry.labels.rows.box.height = this.geometry.heatmap.box.height), this.geometry.heatmap.box.left = this.geometry.margin.left, this.geometry.heatmap.box.top = this.geometry.margin.top;
    let t = this.geometry.heatmap.box.top + this.geometry.heatmap.box.height;
    if (this.options.labels.rows && (this.geometry.heatmap.box.left += this.geometry.labels.rows.box.width + this.geometry.labels.rows.box.padding), this.options.labels.cols && (this.geometry.labels.cols.box.left = this.geometry.heatmap.box.left, this.geometry.labels.cols.box.top = t + this.geometry.labels.cols.box.padding, t += this.geometry.labels.cols.box.padding + this.geometry.labels.cols.box.height), this.options.labels.rows && (this.geometry.labels.rows.box.left = this.geometry.margin.left, this.geometry.labels.rows.box.top = this.geometry.heatmap.box.top), this.options.histogram && (this.geometry.histogram.box.left = this.geometry.heatmap.box.left, this.geometry.histogram.box.top = t + this.geometry.histogram.box.padding, t += this.geometry.histogram.box.padding + this.geometry.histogram.box.height), this.options.legend && (this.geometry.heatmap.legend.box.left = this.geometry.heatmap.box.left + this.geometry.heatmap.box.width + this.geometry.heatmap.legend.box.padding, this.geometry.heatmap.legend.box.top = this.geometry.heatmap.box.top, this.options.histogram && (this.geometry.histogram.legend.box.left = this.geometry.histogram.box.left + this.geometry.histogram.box.width + this.geometry.histogram.legend.box.padding, this.geometry.histogram.legend.box.top = this.geometry.histogram.box.top)), !this.geometry.width && (this.geometry.width = this.geometry.heatmap.box.width + this.geometry.margin.left + this.geometry.margin.right, this.options.labels.rows && (this.geometry.width += this.geometry.labels.rows.box.width + this.geometry.labels.rows.box.padding), this.options.legend)) {
      let e = this.geometry.heatmap.legend.box.width + this.geometry.heatmap.legend.box.padding;
      this.options.histogram && (e = Math.max(e, this.geometry.histogram.legend.box.width + this.geometry.histogram.legend.box.padding)), this.geometry.width += e;
    }
    this.geometry.height || (this.geometry.height = this.geometry.heatmap.box.height + this.geometry.margin.top + this.geometry.margin.bottom, this.options.labels.cols && (this.geometry.height += this.geometry.labels.cols.box.height + this.geometry.labels.cols.box.padding), this.options.histogram && (this.geometry.height += this.geometry.histogram.box.height + this.geometry.histogram.box.padding)), this.options.debug && console.log(this.geometry);
  }
  initHeatmap() {
    this.heatmap = {
      cols: typeof this.options.cols == "function" ? this.options.cols() : this.options.cols,
      rows: typeof this.options.rows == "function" ? this.options.rows() : this.options.rows
    }, this.heatmap.ciri2i = (t, e) => e * this.heatmap.cols.length + t, this.heatmap.d2i = (t) => {
      if (t.i != null) return t.i;
      let e = t.ci;
      e == null && (e = this.heatmap.cols.findIndex((o) => o.valueOf() === t.col.valueOf()));
      let i = t.ri;
      return i == null && (i = this.heatmap.rows.findIndex((o) => o.valueOf() === t.row.valueOf())), e >= 0 && i >= 0 ? this.heatmap.ciri2i(e, i) : -1;
    }, this.heatmap.data = this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.cell).map((t, e) => this.fullHeatmapStruct({
      date: t,
      value: 0,
      i: e
    })), this.data.forEach((t) => {
      const e = this.options.struct(t), i = this.heatmap.d2i(e);
      this.heatmap.data[i] && (this.heatmap.data[i].value += e.value);
    }), this.heatmap.scale = [...this.options.scale], this.heatmap.scale[0] == null && (this.heatmap.scale[0] = g.min(this.heatmap.data, (t) => t.value)), this.heatmap.scale[1] == null && (this.heatmap.scale[1] = g.max(this.heatmap.data, (t) => t.value)), this.options.debug && console.log(this.heatmap);
  }
  initHistogram() {
    this.histogram = {}, this.histogram.data = this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.col).map((t, e) => ({
      date: t,
      value: 0,
      i: e
    })), this.heatmap.data.forEach((t) => {
      this.histogram.data[t.ci].value += t.value;
    }), this.histogram.scale = [...this.options.scale], this.histogram.scale[0] == null && (this.histogram.scale[0] = g.min(this.histogram.data, (t) => t.value)), this.histogram.scale[1] == null && (this.histogram.scale[1] = g.max(this.histogram.data, (t) => t.value));
  }
  _initOptions(t) {
    (typeof t == "string" || t instanceof String) && (t = { selector: t });
    const e = {
      debug: !1,
      selector: null,
      legend: !0,
      histogram: !0,
      frame: !0,
      geometry: {
        width: null,
        height: null,
        heatmap: {
          box: {},
          legend: {
            box: { padding: 5 },
            label: { padding: 5, width: 20 }
          }
        },
        histogram: {
          box: { padding: 10, height: 50 },
          legend: {
            box: { padding: 5 },
            label: { padding: 5, width: 20 }
          }
        },
        square: {
          width: 11,
          height: 11,
          padding: 2
        },
        tooltip: {
          left: 0,
          top: -30
        },
        labels: {
          cols: {
            box: { padding: 5 },
            label: {
              width: 20,
              height: 10
            }
          },
          rows: {
            box: { padding: 5 },
            label: {
              width: 20,
              height: 10
            }
          }
        },
        margin: 10
      },
      period: {
        from: null,
        to: null,
        range: null,
        granularity: {
          cell: null,
          col: null
        }
      },
      scale: [null, null],
      colors: {
        separator: "#AAAAAA",
        frame: "#AAAAAA",
        scale: ["#D8E6E7", "#218380"]
      },
      struct: () => ({}),
      cols: null,
      rows: null,
      labels: {
        cols: null,
        rows: null
      },
      fontSize: 10
    };
    switch (this.profile) {
      case "yearly":
        e.tooltip = { heatmap: "ddd, MMM Do YYYY", histogram: "[Week] w YYYY" }, e.period.range = [1, "year"], e.period.granularity.cell = "day", e.period.granularity.col = "week", e.struct = (i) => ({
          i: +l(i.date).diff(l(this.options.period.from), this.options.period.granularity.cell),
          col: l(i.date).startOf(this.options.period.granularity.col).startOf(this.options.period.granularity.cell).toDate(),
          ri: +i.date.getDay(),
          value: i.value
        }), e.cols = () => this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.col), e.rows = ["Sn", "M", "T", "We", "Th", "F", "S"], e.labels = {
          cols: {
            granularity: "week",
            label: (i) => l(i.date).endOf("week").format("MMM"),
            display: (i) => l(i.date).endOf("week").isSame(l(i.date).endOf("week").startOf("month"), "week"),
            separator: !0
          },
          rows: !0
        };
        break;
      case "monthly":
        e.tooltip = { heatmap: "YYYY-MM-DD hh:mm", histogram: "ddd, MMM Do YYYY" }, e.period.range = [1, "month"], e.period.granularity.cell = "hour", e.period.granularity.col = "day", e.struct = (i) => ({
          i: +l(i.date).diff(l(this.options.period.from), this.options.period.granularity.cell),
          col: l(i.date).startOf(this.options.period.granularity.col).startOf(this.options.period.granularity.cell).toDate(),
          ri: +i.date.getHours(),
          value: i.value
        }), e.cols = () => this.timeRange(this.options.period.from, this.options.period.to, this.options.period.granularity.col), e.rows = [...Array(24).keys()], e.labels = {
          cols: {
            granularity: "day",
            label: (i) => l(i.date).date(),
            display: (i) => l(i.date).day() === 0,
            separator: !0
          },
          rows: !0
        };
        break;
    }
    t = c.mergeDeep(e, t), this.options = t;
  }
  linearRange(t, e, i) {
    return Array.from(
      { length: i },
      (o, h) => t + (e - t) * h / (i - 1)
    );
  }
  prepareLabelsSpecs(t, e) {
    if (t === !0)
      switch (t = { who: e }, e) {
        case "rows":
          t.data = this.heatmap.rows;
          break;
        case "cols":
          t.data = this.heatmap.cols;
          break;
      }
    else Array.isArray(t) ? t = { who: e, data: t } : t.who = e;
    return t.separator && (t.separator === !0 && (t.separator = {}), t.separator.color = t.separator.color ?? this.options.colors.separator, t.separator.thickness = t.separator.thickness ?? 1), t;
  }
  prepareLabelsData(t) {
    let e;
    return t.granularity ? e = this.timeRange(this.options.period.from, this.options.period.to, t.granularity).map((i, o) => ({
      date: i,
      i: o
    })) : t.data && (e = t.data.map((i, o) => ({
      label: i,
      i: o
    }))), t.length = e.length, t.display && (e = e.filter((i) => t.display(i))), e;
  }
  static mergeDeep(...t) {
    const e = (i) => i && typeof i == "object";
    return t.reduce((i, o) => (Object.keys(o).forEach((h) => {
      const n = i[h], s = o[h];
      Array.isArray(n) && Array.isArray(s) ? i[h] = s : e(n) && e(s) ? i[h] = c.mergeDeep(n, s) : i[h] = s;
    }), i), {});
  }
}
typeof window < "u" && (window.ActivityHeatmap = c);
export {
  c as ActivityHeatmap
};
