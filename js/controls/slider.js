// slider.js

function createYearSlider(onInput, min = 0, max = 1, initial = max) {
  const container = chartControls.append("div")
    .attr("id", "slider-container")
    .attr("class", "flex-row flex-gap flex-center")
    .attr("style", "flex-grow: 1;");

  container.append("label")
    .attr("for", "year-slider")
    .html(`Year: <span id="year-label">${initial}</span>`);

  container.append("input")
    .attr("type", "range")
    .attr("id", "year-slider")
    .attr("min", min)
    .attr("max", max)
    .attr("step", 1)
    .attr("value", initial)
    .on("input", (event) => {
      const year = +event.target.value;
      d3.select("#year-label").text(year);
      onInput(year);
    });

  onInput(initial);
}
