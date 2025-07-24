// population_pyramid.js


function loadPopulationData(path, onLoad = (data) => {}) {
  d3.csv(path, d => ({
    country: d["Country Name"],
    code: d["Country Code"],
    sex: d["Sex"],
    ages: d["Ages"],
    year: +d["Year"],
    population: +d["Population"]
  })).then(onLoad);
}


function drawPopulationPyramid(data, {
  title = "Population Pyramid"
} = {}) {

  const maxVal = d3.max(data, d => d.population);

  const x = d3.scaleLinear()
    .domain([-maxVal, maxVal])
    .range([margin.left, width - margin.right]);

  const y = d3.scaleBand()
    .domain(data.map(d => d.ages))
    .range([height - margin.bottom, margin.top])
    .padding(0.1);
  
  // Draw fixed axes
  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => Math.abs(d)));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  function drawBars(data) {
    const males = svg.selectAll(".bar-male")
      .data(data.filter(d => d.sex === "Male"), d => d.ages);

    males.enter()
      .append("rect")
      .attr("class", "bar-male")
      .merge(males)
      .attr("x", d => x(-d.population) - 1)
      .attr("y", d => y(d.ages))
      .attr("width", d => x(0) - x(-d.population))
      .attr("height", y.bandwidth())
      .attr("fill", "steelblue");

    males.exit().remove();

    const females = svg.selectAll(".bar-female")
      .data(data.filter(d => d.sex === "Female"), d => d.ages);

    females.enter()
      .append("rect")
      .attr("class", "bar-female")
      .merge(females)
      .attr("x", x(0) + 1)
      .attr("y", d => y(d.ages))
      .attr("width", d => x(d.population) - x(0))
      .attr("height", y.bandwidth())
      .attr("fill", "hotpink");

    females.exit().remove();
  }

  function drawAnnotations(text, x, y) {
    svg.append("text")
      .attr("class", "annotation")
      .attr("x", x)
      .attr("y", y)
      .text(text);
  }

  drawAnnotations(title, 60, margin.top);

  return (year) => drawBars(data.filter(d => d.year === year));
}
