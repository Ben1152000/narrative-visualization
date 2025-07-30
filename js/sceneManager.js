// sceneManager.js

const svg = d3.select("#canvas");
const chartControls = d3.select("#chart-controls");
const titleScreen = d3.select("#title-screen");
const titleText = d3.select("#title-text");
const sceneIndicators = d3.select("#scene-indicators");
const caption = d3.select("#caption-area");
const captionTitle = d3.select("#caption-title");
const captionBody = d3.select("#caption-body");

let width, height;
const margin = { top: 48, bottom: 64, left: 64, right: 32 };

class SceneManager {
  constructor(scenes = []) {
    this.datasets = {};
    this.scenes = scenes;
    this.currentScene = 0;
    this.stopScene = () => {};
  }

  addScene(scene) { 
    this.scenes.push(scene); 
    return this;
  }

  nextScene() {
    if (this.currentScene < this.scenes.length - 1) {
      ++this.currentScene;
      this.renderCurrentScene();
    }
  }

  prevScene() {
    if (this.currentScene > 0) {
      --this.currentScene;
      this.renderCurrentScene();
    }
  }

  setScene(index) {
    this.currentScene = index;
    this.renderCurrentScene();
  }

  updateDimensions() {
    const bbox = svg.node().getBoundingClientRect();
    width = bbox.width;
    height = bbox.height;
  }

  clearChart() {
    svg.selectAll("*").remove(); // Clear chart
    svg.on(".", null); // Remove bound event listeners
  }

  renderSceneButtons() {
    sceneIndicators.selectAll("*").remove(); // clear old buttons
  
    this.scenes.forEach((_, i) => {
      if (i > 0) {
        sceneIndicators.append("button")
          .attr("class", "square scene-number" + (i === this.currentScene ? " active" : ""))
          .text(i)
          .on("click", () => this.setScene(i));
      }
    });
  
    d3.select(".scene-number.active").node()?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest"
    });
  }

  renderCurrentScene() {
    // Use the Marked library to convert Markdown into HTML
    const parseMarkdown = (content) => { return marked.parse(content !== undefined? content: ""); }

    const scene = this.scenes[this.currentScene];
  
    titleScreen.classed("hide", this.currentScene !== 0);
    if (this.currentScene !== 0) {
      this.renderSceneButtons();
      captionTitle.html(parseMarkdown(scene.title));
      captionBody.html(parseMarkdown(scene.caption));
      caption.node().scrollTop = 0; // Reset caption scroll position
      this.clearChart();
      chartControls.selectAll("*").remove(); // Clear chart controls
      chartControls.classed("hidden", !Boolean(scene.controls));
      this.updateDimensions(); // Dynamically calculate svg size

      this.stopScene(); // stop any prior playback loop
      const result = scene.render(this.datasets);
      this.stopScene = typeof result === "function" ? result : () => {}

    } else {
      titleText.html(parseMarkdown(scene.title));
    }
  }

}
