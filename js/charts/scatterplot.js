// scatterplot.js

function loadScatterplotData(path, onLoad = (data, series) => {}) {
  d3.csv(path).then((data) => {
    const series = {
      r: data.columns[data.columns.length - 3],
      x: data.columns[data.columns.length - 2],
      y: data.columns[data.columns.length - 1],
    }

    onLoad(data.map(d => ({
      country: d["Country Name"],
      code: d["Country Code"],
      region: d["Region"],
      year: +d["Year"],
      r: +d[series.r],
      x: +d[series.x],
      y: +d[series.y]
    })), series);
  });
}


function createScatterplot(data, {
  series = {x: "x", y: "y"},
  domain = {
    x: [0, d3.max(data, d => d.x)], 
    y: [0, d3.max(data, d => d.y)],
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
    .domain([0, d3.max(data, d => d.r)])
    .range([2 * radiusScale, 20 * radiusScale]);

  const colors = {
    "North America":    " #2f6652",  // dark evergreen
    "Caribbean":        " #3a8060",  // light evergreen
    "South America":    " #549146",  // forest green
    "Central America":  " #88b76d",  // olive green
    "Western Europe":   " #bd2d4c",  // bold crimson
    "Eastern Europe":   " #d86b78",  // dusty rose
    "Southeast Europe": " #a84e84",  // magenta-rose
    "West Asia":        " #774280",  // deep plum
    "Central Asia":     " #b28cc6",  // lilac
    "North Africa":     " #925e8b",  // dusty plum
    "Central Africa":   " #f7ce47",  // sunflower yellow
    "West Africa":      " #e1a21e",  // goldenrod
    "East Africa":      " #d28542",  // burnt orange
    "Southern Africa":  " #f4a742",  // amber orange
    "South Asia":       " #3c78b0",  // ocean blue
    "East Asia":        " #4a94c0",  // steel blue
    "Southeast Asia":   " #2e6e9e",  // deep teal blue
    "Oceania":          " #e858d2",  // hot pink
  }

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

  const tooltips = {
    selected: chartControls.append("div")
      .attr("class", "tooltip")
      .style("opacity", 0),
    hovered: chartControls.append("div")
      .attr("class", "tooltip")
      .style("opacity", 0),
  }

  function drawTooltips() {
    if (selected !== null) {
      tooltips.selected.style("opacity", 1)
        .html(selected.country)
        .style("left", x(selected.x) + "px")
        .style("top", y(selected.y) + "px");
    } else tooltips.selected.style("opacity", 0);

    if (hovered !== null) {
      tooltips.hovered.style("opacity", 1)
        .html(hovered.country)
        .style("left", x(hovered.x) + "px")
        .style("top", y(hovered.y) + "px");
    } else tooltips.hovered.style("opacity", 0);
  }

  let selected = null;
  let hovered = null;

  function highlightPoints() {
    svg.selectAll("circle")
      .attr("stroke", null)
      .attr("stroke-width", 0)
      .attr("opacity", 0.8);

    svg.selectAll("circle")
      .filter(d => [selected, hovered].includes(d))
      .raise()
      .attr("stroke", "#000")
      .attr("stroke-width", 1.5)
      .attr("opacity", 1);
  }

  function drawPoints(currentData) {
    currentData = currentData.filter(d => d.x > 0 && d.y > 0);

    // Update value of selected point
    if (selected)
      selected = currentData.find(d => d.code === selected.code);
  
    const points = svg.selectAll("circle")
      .data(currentData, d => d.code);

    points.enter()
      .append("circle")
      .merge(points)
      .attr("cx", d => x(d.x))
      .attr("cy", d => y(d.y))
      .attr("r", d => r(d.r))
      .attr("fill", d => colors[d.region])
      .attr("opacity", 0.8);

    points.exit().remove();

    drawTooltips();

    function selectPoint(point) {
      selected = point;
      highlightPoints([selected, hovered]);
      drawTooltips();
    }

    function hoverPoint(point) {
      hovered = point;
      highlightPoints([selected, hovered]);
      drawTooltips();
    }

    function findClosestWithinRadius(points, location, radius) {
      let closest = { point: null, dist: Infinity };
      for (const point of points) {
        const dx = x(point.x) - location[0];
        const dy = y(point.y) - location[1];
        const dist = dx * dx + dy * dy;
        if (dist < radius && dist < closest.dist) {
          closest = { point: point, dist: dist };
        }
      }
      return closest;
    }

    svg.on("mousemove", (event) => {
      hoverPoint(findClosestWithinRadius(currentData, d3.pointer(event), radius = 2000).point);
    });
    svg.on("mouseleave", () => hoverPoint(null));
    svg.on("click", () => selectPoint(hovered));
  }

  return (year) => drawPoints(data.filter(d => d.year === year));
}
