// map.js

function createMap({data, geographies,
  series = {year: "year", size: "size", color: "color"},
  labels = {year: "Year", size: "Size", color: "Color"},
  colorScale = d3.scaleSequential()
    .domain([d3.min(data, d => +d.values[series.color]), d3.max(data, d => +d.values[series.color])])
    .interpolator(d3.interpolateViridis),
} = {}) {
  const projection = d3.geoNaturalEarth2()
    .scale(height / 2.8)
    .rotate([-11, 0])
    .center([5, 16])
    .translate([width / 2, height / 2]);

  const path = d3.geoPath().projection(projection);

  const g = svg.append("g");

  // Zoom behavior
  // const zoom = d3.zoom()
  //   .scaleExtent([1, 8])  // Zoom range
  //   .translateExtent([[width / 2 - height, 0], [width / 2 + height, height]])  // Limits for panning
  //   .extent([[0, 0], [width, height]])  // Viewport extent
  //   .on("zoom", (event) => {
  //     g.attr("transform", event.transform);
  //   });

  // svg.call(zoom);

  const r = d3.scaleSqrt() // square-root to make area proportional
    .domain([0, d3.max(data, d => +d.values[series.size])])
    .range([1.5, 20]);

  const color = colorScale;

  const formatNumber = (n) => n.toLocaleString(undefined, {
    minimumFractionDigits: 0, maximumFractionDigits: 2
  });

  const generateContent = (d) => ({ 
    x: d.centroid[0],
    y: d.centroid[1],
    content: `${d.data.country}<br />
              ${labels.size}: ${formatNumber(d.data.values[series.size])}<br />
              ${labels.color}: ${formatNumber(d.data.values[series.color])}`
  })

  const tooltips = {
    select: createTooltip(generateContent), 
    hover: createTooltip(generateContent),
  }

  let hovered = null;
  let selected = null;

  function findClosestWithinRadius(points, location, radius) {
    let closest = { point: null, dist: Infinity };
    for (const point of points) {
      const dx = point.centroid[0] - location[0];
      const dy = point.centroid[1] - location[1];
      const dist = dx * dx + dy * dy;
      if (dist < radius && dist < closest.dist) {
        closest = { point: point, dist: dist };
      }
    }
    return closest;
  }

  let countries = topojson.feature(geographies, geographies.objects.countries).features
  .map(d => ({...d,
    properties: {...d.properties,
      centroid: d.properties.center ? projection(d.properties.center) : path.centroid(d),
    }
  }));

  // Draw country outlines
  g.selectAll("path")
    .data(countries, d => d.properties.code)
    .enter()
    .append("path")
    .attr("d", path)
    .attr("fill", "#eee")
    .attr("stroke", "#fff")
    .attr("stroke-width", 0.2);

  // Draw data points
  g.selectAll("circle")
    .data(countries, d => d.properties.code)
    .enter()
    .append("circle")
    .attr("transform", d => `translate(${d.properties.centroid[0]},${d.properties.centroid[1]})`)
    .attr("r", 0)
    .attr("fill", "white")
    .attr("opacity", 0.8);

  function highlightPoints(points) {
    g.selectAll("circle")
      .attr("stroke", "#666")
      .attr("stroke-width", 1)
      .attr("opacity", 0.8)
      .filter(d => points.map(d => d ? d.code : null).includes(d.properties.code))
      .raise()
      .attr("stroke", "#000")
      .attr("stroke-width", 1.5)
      .attr("opacity", 1);
  }

  svg.on("mousemove", (event) => {
    hovered = findClosestWithinRadius(
      countries.filter(d => d.properties.data).map(d => d.properties),
      d3.pointer(event),
      radius = 2000,
    ).point;
    highlightPoints([selected, hovered]);
    tooltips.hover.update(hovered);
  });
  svg.on("mouseleave", () => {
    hovered = null;
    highlightPoints([selected, hovered]);
    tooltips.hover.update(null);
  });
  svg.on("click", () => {
    selected = hovered;
    highlightPoints([selected, hovered]);
    tooltips.select.update(hovered);
  });

  function updateMap(currentData) {
    currentData = new Map(currentData.map(d => [d.code, d])); // map data by code
    countries.forEach(d => {
      d.properties.data = currentData.get(d.properties.code) || null;
    });

    // Update value of tooltips
    if (selected) selected.data = currentData.get(selected.code) || null;
    if (hovered) hovered.data = currentData.get(hovered.code) || null;

    tooltips.select.update(selected);
    tooltips.hover.update(hovered);

    // Update fill color of paths
    g.selectAll("path")
      .data(countries, d => d.properties.code)
      .attr("fill", d => d.properties.data ? color(d.properties.data.values[series.color]) || "#ccc" : "#eee");

    g.selectAll("circle")
      .data(countries.filter(d => d.properties.data), d => d.properties.code)
      .attr("transform", d => `translate(${d.properties.centroid[0]},${d.properties.centroid[1]})`)
      .attr("r", d => r(+d.properties.data.values[series.size]))
      .attr("fill", "white")
      .attr("opacity", 0.8);
    
    highlightPoints([selected, hovered]);
  }

  function drawLegend({x = 0, y = 0, width = width / 4, height = 10} = {}) {
    const legendSvg = svg.append("g")
      .attr("class", "legend")
      .attr("transform", `translate(${x},${y + height})`);
    
    const defs = svg.append("defs");
    const gradient = defs.append("linearGradient")
      .attr("id", "legend-gradient")
      .attr("x1", "0%").attr("x2", "100%")
      .attr("y1", "0%").attr("y2", "0%");
    
    // Compute t-to-color mapping from scale's domain
    const domain = colorScale.domain();
    const min = domain[0];
    const max = domain[domain.length - 1]
    const steps = 20;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const val = min + t * (max - min);
      gradient.append("stop")
        .attr("offset", `${t * 100}%`)
        .attr("stop-color", colorScale(val));
    }

    legendSvg.append("rect")
      .attr("width", width)
      .attr("height", height)
      .style("fill", "url(#legend-gradient)");

    const legendScale = d3.scaleLinear()
      .domain(color.domain())
      .range([0, domain.length > 2 ? width / 5 : width]);

    const legendAxis = d3.axisBottom(legendScale)
      .ticks(5)
      .tickSize(height + 4)
      .tickFormat(d3.format(".2s"));

    legendSvg.append("text")
      .attr("transform", `translate(0,-10)`)
      .attr("font-size", "16px")
      .text(labels.color);

    legendSvg.append("g")
      .attr("transform", `translate(0,0)`)
      .call(legendAxis)
      .select(".domain").remove();
  }

  drawLegend({x: 10, y: height - margin.bottom, width: 200, height: 10});

  return (year) => updateMap(data.filter(d => d.values[series.year] === year));
}
