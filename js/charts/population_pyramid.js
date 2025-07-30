// population_pyramid.js

function createPopulationPyramid({data, title} = {}) {
  const maxVal = d3.max(data, d => d3.max(Object.values(d.values))) * 1.15;

  const x = d3.scaleLinear()
    .domain([-maxVal, maxVal])
    .range([margin.left, width - margin.right]);

  const y = d3.scaleBand()
    .domain(data.map(d => d.ages))
    .range([height - margin.bottom, margin.top + 10])
    .padding(0.1);
  
  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => d3.format(",")(Math.abs(d))));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  if (title) {
    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("x", (width + margin.left - margin.right) / 2)
      .attr("y", margin.top - 8)
      .attr("font-size", "16px")
      .attr("font-weight", "bold")
      .text(title);
  }

  svg.append("text")
    .attr("text-anchor", "end")
    .attr("x", (width + margin.left - margin.right) * 0.46)
    .attr("y", height - margin.bottom + 40)
    .attr("fill", "steelblue")
    .text("Male Population");

  svg.append("text")
    .attr("text-anchor", "start")
    .attr("x", (width + margin.left - margin.right) * 0.54)
    .attr("y", height - margin.bottom + 40)
    .attr("fill", "hotpink")
    .text("Female Population");

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .attr("x", -((height + margin.top - margin.bottom) / 2))
    .attr("y", margin.left - 48)
    .text("Age cohort");

  const barLabel = svg.append("text")
    .attr("class", "bar-label")
    .attr("font-size", "12px")
    .attr("fill", "#000")
    .attr("text-anchor", "middle")
    .attr("pointer-events", "none")
    .style("display", "none");

  let hovered = null;

  function highlightBars() {
    svg.selectAll("rect")
      .attr("stroke-width", 0)
      .filter(d => [hovered].includes(d))
      .attr("stroke-width", 1.5);

    if (hovered) {
      barLabel
        .raise()
        .attr("x", hovered.sex === "Male" ? x(-hovered.population) - 6 : x(hovered.population) + 6)
        .attr("y", y(hovered.ages) + y.bandwidth() / 2 + 4)
        .attr("text-anchor", hovered.sex === "Male" ? "end" : "start")
        .attr("fill", hovered.sex === "Male" ? "steelblue" : "hotpink")
        .text(d3.format(",")(hovered.population))
        .style("display", "block");
    } else barLabel.style("display", "none");
  }

  function drawBars(data) {
    if (hovered) hovered = data.find(d => d.sex === hovered.sex && d.ages === hovered.ages) || null;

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
      .attr("stroke", "midnightblue")
      .attr("stroke-width", 0)
      .on("mouseenter", (event, d) => { hovered = d; highlightBars(); })
      .on("mouseleave", () => { hovered = null; highlightBars(); });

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
      .attr("stroke", "mediumvioletred")
      .attr("stroke-width", 0)
      .on("mouseenter", (event, d) => { hovered = d; highlightBars(); })
      .on("mouseleave", () => { hovered = null; highlightBars(); });

    females.exit().remove();

    highlightBars();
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
