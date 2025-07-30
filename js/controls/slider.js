// slider.js

function createYearSlider(onInput, min = 0, max = 1, initial = min) {
  const container = chartControls.append("div")
    .attr("id", "slider-container")
    .attr("class", "flex-row flex-gap flex-center")
    .attr("style", "flex-grow: 1;");

  container.append("label")
    .attr("for", "year-slider")
    .html(`Year: <span id="year-label">${initial}</span>`);

  const slider = container.append("input")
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

  let interval = null;
  let playing = false;
  const playbackSpeed = 75 // speed (ms per step)

  function playSlider() {
    playing = true;
    playButton.text("⏸");
    if (+slider.node().value === max) slider.node().value = min;
    interval = setInterval(() => {
      let current = +slider.node().value;
      if (current < max) {
        slider.node().value = current + 1;
        slider.dispatch("input");
      } else pauseSlider()
    }, playbackSpeed); // speed (ms per step)
  }

  function pauseSlider() {
    console.log("STOPPING");
    clearInterval(interval);
    playButton.text("▶");
    playing = false;
  }

  const playButton = container.append("button")
    .attr("id", "play-button")
    .attr("class", "square")
    .text("▶")
    .on("click", () => playing ? pauseSlider() : playSlider());

  onInput(initial);
  playSlider();

  console.log("RETURNING")

  return pauseSlider
}
