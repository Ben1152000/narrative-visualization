// tooltip.js

function createTooltip(generateContent = (data) => ({ x: 0, y: 0, content: null })) {
  let data = null;

  const tooltip = chartControls.append("div")
    .attr("class", "tooltip")
    .style("opacity", 0)

  function drawTooltip() {
    if (data !== null) {
      const result = generateContent(data);
      if (Number.isFinite(result.x) && Number.isFinite(result.y)) {
        tooltip.style("opacity", 1)
          .style("left", result.x + "px")
          .style("top", result.y + "px")
          .html(result.content);
        return;
      }
    }
    tooltip.style("opacity", 0);
  }

  function updateTooltip(tooltipData) {
    data = tooltipData;
    drawTooltip();
  }

  return { draw: drawTooltip, update: updateTooltip };
}
