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
  series = { x: "x", y: "y" },
  domain = {
    x: d3.extent(data, d => d.values[series.x]),
    y: [0, d3.max(data, d => d.values[series.y])],
  },
  logScale = { x: false, y: false }
} = {}) {
  const x = (logScale.x ? d3.scaleLog() : d3.scaleLinear())
    .domain(domain.x).nice()
    .range([margin.left, width - margin.right]);

  const y = (logScale.y ? d3.scaleLog() : d3.scaleLinear())
    .domain(domain.y).nice()
    .range([height - margin.bottom, margin.top]);

  console.log(data[0])

  const line = d3.line()
    .x(d => x(d.values[series.x]))
    .y(d => y(d.values[series.y]))
    .defined(d => d.values[series.y] > 0 && d.values[series.x] > 0);

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  // Group data by country
  const countries = d3.group(data, d => d.code);

  svg.selectAll(".line")
    .data(countries.values())
    .enter()
    .append("path")
    .attr("class", "line")
    .attr("fill", "none")
    .attr("stroke", d => regionColors[d[0].region] || "steelblue")
    .attr("stroke-width", 2)
    .attr("d", d => line(d.sort((a, b) => a[series.x] - b[series.x])));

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
}
