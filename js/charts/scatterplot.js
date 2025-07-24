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


function drawScatterplot(data, {
  series = {x: "x", y: "y"},
  domain = {
    x: [0, d3.max(data, d => d.x)], 
    y: [0, d3.max(data, d => d.y)],
  },
  logScale = { x: false, y: false },
  radiusScale = 1,
  title = "Scatterplot",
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

  const tooltip = chartControls.append("div")
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("padding", "4px 8px")
    .style("background", "#fff")
    .style("border", "1px solid #ccc")
    .style("border-radius", "4px")
    .style("pointer-events", "none")
    .style("font-size", "12px")
    .style("opacity", 0);

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  function drawPoints(data) {
    filtered = data.filter(d => d.x > 0 && d.y > 0);
    const points = svg.selectAll("circle").data(filtered);

    points.enter()
      .append("circle")
      .merge(points)
      .attr("cx", d => x(d.x))
      .attr("cy", d => y(d.y))
      .attr("r", d => r(d.r))
      .attr("fill", d => colors[d.region])

    points.exit().remove();

    let selected = null;

    function createTooltip(d) {
      selected = d;

      svg.selectAll("circle")
        .attr("stroke", null)
        .attr("stroke-width", 0)
        .attr("opacity", 0.8);

      svg.selectAll("circle")
        .filter(d => d === selected)
        .raise()
        .attr("stroke", "#000")
        .attr("stroke-width", 1.5)
        .attr("opacity", 1);

      tooltip.style("opacity", 1)
        .html(d.country)
        .style("left", (x(d.x) + 10) + "px")
        .style("top", (y(d.y) - 30) + "px");
    }

    function removeTooltip() {
      selected = null;

      svg.selectAll("circle")
        .attr("stroke", null)
        .attr("stroke-width", 0)
        .attr("opacity", 0.8);
  
      tooltip.style("opacity", 0);
    }

    // If hovering over a data point
    svg.on("mousemove", (event) => {
      const [mx, my] = d3.pointer(event);
      let minDist = Infinity;
      let closest = null;
  
      for (const d of filtered) {
        const dx = x(d.x) - mx;
        const dy = y(d.y) - my;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          closest = d;
        }
      }

      if (minDist < 2000) {
        if (closest !== selected) {
          createTooltip(closest);
        }
      } else removeTooltip()
    });
  
    svg.on("mouseleave", () => removeTooltip());
  };

  // Return callback for drawing points
  return (year) => drawPoints(data.filter(d => d.year === year));
}
