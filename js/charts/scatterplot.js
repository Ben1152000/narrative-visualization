// scatterplot.js

if (typeof regionColors === "undefined") var regionColors;

function loadScatterplotData(path, onLoad = (data, series) => {}) {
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


function createScatterplot(data, {
  series = {year: "year", x: "x", y: "y", r: "r"},
  domain = {
    x: [0, d3.max(data, d => d.values[series.x])], 
    y: [0, d3.max(data, d => d.values[series.y])],
  },
  logScale = { x: false, y: false },
  radiusScale = 1,
} = {}) {
  const x = (logScale.x ? d3.scaleLog() : d3.scaleLinear())
    .domain(domain.x).nice()
    .range([margin.left, width - margin.right]);

  const y = (logScale.y ? d3.scaleLog() : d3.scaleLinear())
    .domain(domain.y).nice()
    .range([height - margin.bottom, margin.top]);

  const r = d3.scaleSqrt() // square-root to make area proportional
    .domain([0, d3.max(data, d => d.values[series.r])])
    .range([2 * radiusScale, 20 * radiusScale]);

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("x", (width + margin.left - margin.right) / 2)
    .attr("y", height - margin.bottom + 40)
    .text(series.x);

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .attr("x", -((height + margin.top - margin.bottom) / 2))
    .attr("y", margin.left - 40)
    .text(series.y);

  function highlightPoints(points) {
    svg.selectAll("circle")
      .attr("stroke", null)
      .attr("stroke-width", 0)
      .attr("opacity", 0.8);

    svg.selectAll("circle")
      .filter(d => points.includes(d))
      .raise()
      .attr("stroke", "#000")
      .attr("stroke-width", 1.5)
      .attr("opacity", 1);
  }

  const tooltips = {
    select: createTooltip(d => ({ 
      x: x(d.values[series.x]),
      y: y(d.values[series.y]),
      content: d.country
    })),
    hover: createTooltip(d => ({ 
      x: x(d.values[series.x]),
      y: y(d.values[series.y]),
      content: d.country
    })),
  }

  let selected = null;
  let hovered = null;

  function drawPoints(currentData) {
    // Update value of selected point
    if (selected) selected = currentData.find(d => d.code === selected.code) || null;

    // Filter out negative values.
    currentData = currentData.filter(d => d.values[series.x] > 0 && d.values[series.y] > 0);

    const points = svg.selectAll("circle")
      .data(currentData, d => d.code);

    points.enter()
      .append("circle")
      .merge(points)
      .attr("cx", d => x(d.values[series.x]))
      .attr("cy", d => y(d.values[series.y]))
      .attr("r", d => r(d.values[series.r]))
      .attr("fill", d => regionColors[d.region])
      .attr("opacity", 0.8);

    points.exit().remove();

    highlightPoints([selected, hovered])
    tooltips.select.update(selected);

    function findClosestWithinRadius(points, location, radius) {
      let closest = { point: null, dist: Infinity };
      for (const point of points) {
        const dx = x(point.values[series.x]) - location[0];
        const dy = y(point.values[series.y]) - location[1];
        const dist = dx * dx + dy * dy;
        if (dist < radius && dist < closest.dist) {
          closest = { point: point, dist: dist };
        }
      }
      return closest;
    }

    svg.on("mousemove", (event) => {
      hovered = findClosestWithinRadius(currentData, d3.pointer(event), radius = 2000).point;
      highlightPoints([selected, hovered]);
      tooltips.hover.update(hovered);
    });
    svg.on("mouseleave", () => {
      hovered = null;
      highlightPoints([selected, hovered]);
      tooltips.hover.update(null);
    });
    svg.on("click", () => {
      selected = hovered;
      highlightPoints([selected, hovered]);
      tooltips.select.update(hovered);
    });
  }

  return (year) => drawPoints(data.filter(d => d.values[series.year] === year));
}
