// sceneManager.js

const svg = d3.select("#canvas");
const chartControls = d3.select("#chart-controls");
const titleScreen = d3.select("#title-screen");
const titleText = d3.select("#title-text");
const sceneIndicators = d3.select("#scene-indicators");
const caption = d3.select("#caption-area");
const captionTitle = d3.select("#caption-title");
const captionBody = d3.select("#caption-body");

let scene, width, height;

function nextScene() {
  if (scene < scenes.length - 1) {
    ++scene;
    renderScene();
  }
}

function prevScene() {
  if (scene > 0) {
    --scene;
    renderScene();
  }
}

function setScene(i) {
  scene = i;
  renderScene();
}

function updateDimensions() {
  const bbox = svg.node().getBoundingClientRect();
  width = bbox.width;
  height = bbox.height;
}

function renderSceneButtons() {
  sceneIndicators.selectAll("*").remove(); // clear old buttons

  scenes.forEach((_, i) => {
    if (i > 0) {
      sceneIndicators.append("button")
        .attr("class", "scene-number" + (i === scene ? " active" : ""))
        .text(i)
        .on("click", () => setScene(i));
    }
  });

  d3.select(".scene-number.active").node()?.scrollIntoView({
    behavior: "smooth",
    inline: "center",
    block: "nearest"
  });
}

function clearChart() {
  svg.selectAll("*").remove(); // Clear chart
  svg.on(".", null); // Remove bound event listeners
}

function renderScene() {
  // Use the Marked library to convert Markdown into HTML
  parseMarkdown = (content) => { return marked.parse(content !== undefined? content: ""); }

  titleScreen.classed("hide", scene !== 0);
  if (scene !== 0) {
    renderSceneButtons();
    captionTitle.html(parseMarkdown(scenes[scene].title));
    captionBody.html(parseMarkdown(scenes[scene].caption));
    caption.node().scrollTop = 0; // Reset caption scroll position
    clearChart();
    chartControls.selectAll("*").remove(); // Clear chart controls
    chartControls.classed("hidden", !Boolean(scenes[scene].controls));
    updateDimensions(); // Dynamically calculate svg size
    scenes[scene].render();
  } else {
    titleText.html(parseMarkdown(scenes[scene].title));
  }
}

// Navigate between scenes using the arrow keys
d3.select(window).on("keydown", (event) => {
  if (event.key === "Enter" || event.key === "ArrowRight") { 
    event.preventDefault();
    nextScene();
  } else if (event.key === "ArrowLeft") { 
    event.preventDefault();
    prevScene();
  }
});

// When the window loads, render the title scene
d3.select(window).on("load", () => setScene(0));
