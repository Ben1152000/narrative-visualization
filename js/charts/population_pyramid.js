// population_pyramid.js

function loadPopulationData(path, onLoad = (data) => {}) {
  Promise.all([d3.csv(path)]).then(([data]) => {
    onLoad(data.map(d => ({
      country: d["Country Name"],
      code: d["Country Code"],
      sex: d["Sex"],
      ages: d["Ages"],
      values: Object.fromEntries(
        data.columns
          .slice(5, data.columns.length)
          .map(year => [year, +d[year]])
      ),
    })));
  });
}


function createPopulationPyramid(data, {

} = {}) {
  const maxVal = d3.max(data, d => d3.max(Object.values(d.values)));

  const x = d3.scaleLinear()
    .domain([-maxVal, maxVal])
    .range([margin.left, width - margin.right]);

  const y = d3.scaleBand()
    .domain(data.map(d => d.ages))
    .range([height - margin.bottom, margin.top])
    .padding(0.1);
  
  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => d3.format(",")(Math.abs(d))));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("x", (width + margin.left - margin.right) / 2)
    .attr("y", height - margin.bottom + 40)
    .text("Total population");

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .attr("x", -((height + margin.top - margin.bottom) / 2))
    .attr("y", margin.left - 48)
    .text("Age cohort");

  let hovered = null;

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
      .attr("fill", "steelblue")
      .on("mouseenter", (event, d) => {
        hovered = d;
        highlightBars();
      })
      .on("mouseleave", () => {
        hovered = null;
        highlightBars();
      });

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
      .attr("fill", "hotpink")
      .on("mouseenter", (event, d) => {
        hovered = d;
        highlightBars();
      })
      .on("mouseleave", () => {
        hovered = null;
        highlightBars();
      });

    females.exit().remove();
  }

  function highlightBars() {
    svg.selectAll("rect")
      .attr("stroke", null)
      .attr("stroke-width", 0);

    svg.selectAll("rect")
      .filter(d => [hovered].includes(d))
      .attr("stroke", "#000")
      .attr("stroke-width", 1.5);
  }

  return (year) => drawBars(data.map(d => ({
    country: d.country,
    code: d.code,
    sex: d.sex,
    ages: d.ages,
    year: year,
    population: d.values[year.toString()]
  })));
}
