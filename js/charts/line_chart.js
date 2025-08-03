// line_chart.js

function createLineChart({data, title,
  series = { x: "Year", ys: [] },
  labels = { ...series, y: "Series" },
  domain = {
    x: d3.extent(data, d => d.values[series.x]),
    y: [0, d3.max(data, d => d3.max(series.ys, y => d.values[y]))],
  },
  axisFormat = { x: d => d, y: d => d },
  logScale = { x: false, y: false },
  colors = [],
  annotations = [] // array of { x, label }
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
    .call(d3.axisBottom(x).tickFormat(axisFormat.x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(ys).tickFormat(axisFormat.y));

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

  if (title) {
    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("x", (width + margin.left - margin.right) / 2)
      .attr("y", margin.top - 16)
      .attr("font-size", "16px")
      .attr("font-weight", "bold")
      .text(title);
  }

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

      const formatNumber = (n) => n.toLocaleString(undefined, {
        minimumFractionDigits: 0, maximumFractionDigits: 2
      });

      const mouseY = d3.pointer(event)[1];

      // Build list of y positions and distances from cursor
      const yPositions = series.ys.map((y, j) => {
        const yVal = d.values[y];
        const yPos = ys(yVal);
        const dist = Math.abs(mouseY - yPos);
        return { index: j, yVal, yPos, dist };
      });

      // Find closest point in Y
      const closest = yPositions.reduce((a, b) => (a.dist < b.dist ? a : b));

      // Draw all points
      yPositions.forEach(({ index, yVal, yPos }) => {
        hoverPoints[index]
          .attr("cx", x(xVal))
          .attr("cy", yPos)
          .style("opacity", yVal ? 1 : 0);
        hoverText[index]
          .attr("x", x(xVal) + (x(xVal) < width * 0.8 ? 6 : -6))
          .attr("y", yPos - 6)
          .attr("text-anchor", x(xVal) < width * 0.8 ? "start" : "end")
          .text(`${labels.ys[index]}: ${yVal ? formatNumber(yVal) : "–"}`)
          .style("opacity", yVal ? 1 : 0);
      });

      // Bring closest to front
      hoverPoints[closest.index].raise();
      hoverText[closest.index].raise();
    }
  })
  .on("mouseleave", () => {
    hoverLine.style("opacity", 0);
    hoverPoints.forEach(dot => dot.style("opacity", 0));
    hoverText.forEach(text => text.style("opacity", 0));
  });

  // Vertical line annotations
  annotations.forEach(({ x: xVal, label }) => {
    const screenX = x(xVal);
    if (screenX >= margin.left && screenX <= width - margin.right) {
      svg.append("line")
        .attr("x1", screenX)
        .attr("x2", screenX)
        .attr("y1", margin.top)
        .attr("y2", height - margin.bottom)
        .attr("stroke", "#666")
        .attr("stroke-dasharray", "4")
        .attr("stroke-width", 1);

      svg.append("text")
        .attr("x", screenX + 4)
        .attr("y", margin.top + 12)
        .attr("font-size", "12px")
        .attr("fill", "#666")
        .text(label);
    }
  });
}
