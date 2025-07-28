// line_chart.js

if (typeof regionColors === "undefined") var regionColors;

function loadLineChartData(path, onLoad = (data, series) => {}) {
  Promise.all([d3.csv(path), d3.csv("data/region-colors.csv")]).then(([data, colorData]) => {
    regionColors = Object.fromEntries(colorData.map(d => [d.Region, d.Color.trim()]));

    const series = data.columns.slice(4, data.columns.length);

    onLoad(data.map(d => ({
      country: d["Country Name"],
      code: d["Country Code"],
      region: d["Region"],
      values: Object.fromEntries(series.map(s => [s, +d[s]]))
    })), series);
  });
}


function createLineChart(data, {
  series = { x: "Year", ys: [] },
  labels = { ...series, y: "Series" },
  domain = {
    x: d3.extent(data, d => d.values[series.x]),
    y: [0, d3.max(data, d => d3.max(series.ys, y => d.values[y]))],
  },
  logScale = { x: false, y: false },
  colors = [],
} = {}) {
  const x = (logScale.x ? d3.scaleLog() : d3.scaleLinear())
    .domain(domain.x).nice()
    .range([margin.left, width - margin.right]);

  const ys = (logScale.y ? d3.scaleLog() : d3.scaleLinear())
    .domain(domain.y).nice()
    .range([height - margin.bottom, margin.top]);

  // Axis
  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(ys));

  // Line generator for each y series
  series.ys.forEach((y, i) => {
    const line = d3.line()
      .x(d => x(d.values[series.x]))
      .y(d => ys(d.values[y]))
      .defined(d => Number.isFinite(d.values[series.x]) && Number.isFinite(d.values[y]) && d.values[y] !== 0);

    svg.append("path")
      .datum(data.sort((a, b) => a.values[series.x] - b.values[series.x]))
      .attr("class", `line line-${i}`)
      .attr("fill", "none")
      .attr("stroke", i < colors.length ? colors[i] : "gray")
      .attr("stroke-width", 2)
      .attr("d", line);
  })

  // Axis labels
  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("x", (width + margin.left - margin.right) / 2)
    .attr("y", height - margin.bottom + 40)
    .text(labels.x);

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .attr("x", -((height + margin.top - margin.bottom) / 2))
    .attr("y", margin.left - 40)
    .text(labels.y);

  labels.ys.forEach((y, i) => {
    svg.append("text")
      .attr("text-anchor", "end")
      .attr("x", width - margin.right)
      .attr("y", margin.top + i * 20)
      .attr("fill", i < colors.length? colors[i] : "gray")
      .text(y);
  });

  // Hover interaction
  const hoverLine = svg.append("line")
    .attr("stroke", "#aaa")
    .attr("stroke-dasharray", "4")
    .attr("y1", margin.top)
    .attr("y2", height - margin.bottom)
    .style("opacity", 0);

  const hoverPoints = series.ys.map((y, i) =>
    svg.append("circle")
      .attr("r", 4)
      .attr("fill", i < colors.length ? colors[i] : "gray")
      .style("opacity", 0)
  );

  const hoverText = series.ys.map((y, i) =>
    svg.append("text")
      .attr("stroke", "white")
      .attr("stroke-width", 4)
      .attr("paint-order", "stroke")  // ensures stroke renders behind fill
      .attr("fill", i < colors.length ? colors[i] : "gray")
      .attr("font-size", "12px")
      .style("pointer-events", "none")
      .style("opacity", 0)
  );

  svg.on("mousemove", (event) => {
    const xVal = Math.round(x.invert(d3.pointer(event)[0]));
    const d = data.find(d => d.values[series.x] === xVal);

    if (d !== undefined) {
      hoverLine.style("opacity", 1)
        .attr("x1", x(xVal))
        .attr("x2", x(xVal));

      series.ys.forEach((y, j) => {
        const yVal = d.values[y];
        hoverPoints[j]
          .attr("cx", x(xVal))
          .attr("cy", ys(yVal))
          .style("opacity", yVal);
        hoverText[j]
          .attr("x", x(xVal) + 6)
          .attr("y", ys(yVal) - 6)
          .text(`${yVal ? yVal.toFixed(2) : "–"}`)
          .style("opacity", yVal);
      });
    }
  })
  .on("mouseleave", () => {
    hoverLine.style("opacity", 0);
    hoverPoints.forEach(dot => dot.style("opacity", 0));
    hoverText.forEach(text => text.style("opacity", 0));
  });
}
