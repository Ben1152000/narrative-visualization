
function drawScatterplot(data, {
  series = {x: "x", y: "y"},
  domain = {
    x: [0, d3.max(data, d => d.x)], 
    y: [0, d3.max(data, d => d.y)]
  },
  radius = 5,
  color = "steelblue",
  title = "Scatterplot",
} = {}) {
  const x = d3.scaleLinear()
    .domain(domain.x).nice()
    .range([margin.left, width - margin.right]);

  const y = d3.scaleLinear()
    .domain(domain.y).nice()
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  function drawPoints(data) {

    const points = svg.selectAll("circle").data(data);

    points.enter()
      .append("circle")
      .merge(points)
      .attr("cx", d => x(d.x))
      .attr("cy", d => y(d.y))
      .attr("r", radius)
      .attr("fill", color);

    points.exit().remove();
  };

  function drawAnnotations(text, x, y) {
    svg.append("text")
      .attr("class", "annotation")
      .attr("x", x)
      .attr("y", y)
      .text(text);
  }

  drawAnnotations(title, 60, margin.top);

  // Return callback for drawing points
  return (year) => drawPoints(data.filter(d => d.year === year));
}
