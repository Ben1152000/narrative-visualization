// map.js

if (typeof regionColors === "undefined") var regionColors;

function loadMapData(
  path = {data: "", geographies: ""}, 
  onLoad = (data, geographies) => {},
) {
  Promise.all([
    d3.csv(path.data),
    d3.json(path.geographies),
    d3.csv("data/region-colors.csv"), 
  ]).then(([data, geographies, colorData]) => {
    regionColors = Object.fromEntries(colorData.map(d => [d.Region, d.Color.trim()]));

    onLoad(data.map(d => ({
      name: d["Country Name"],
      code: d["Country Code"],
      region: d["Region"],
      year: +d["Year"],
      population: +d["Population, total"],
    })), geographies);
  });
}


function createMap(data, geographies, {

} = {}) {
  const projection = d3.geoNaturalEarth1()
    .scale(height / 2.6)
    .center([5, 12])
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

  const tooltips = {
    select: createTooltip(d => ({ x: d.x, y: d.y, content: d.name })),
    hover: createTooltip(d => ({ x: d.x, y: d.y, content: d.name })),
  }

  let hovered = null;
  let selected = null;

  function findClosestWithinRadius(points, location, radius) {
    let closest = { point: null, dist: Infinity };
    for (const point of points) {
      const dx = point.x - location[0];
      const dy = point.y - location[1];
      const dist = dx * dx + dy * dy;
      if (dist < radius && dist < closest.dist) {
        closest = { point: point, dist: dist };
      }
    }
    return closest;
  }

  function drawMap(currentData) {
    currentData = new Map(currentData.map(d => [d.code, d])); // map data by code
    
    // Update value of selected point
    if (selected) selected = currentData.get(selected.code) || null;

    // Merge currentData with geographic data.
    const countries = topojson.feature(geographies, geographies.objects.countries).features
      .map(d => ({
        ...d,
        properties: {
          ...d.properties,
          x: path.centroid(d)[0],
          y: path.centroid(d)[1],
          data: currentData.get(d.properties.code),
        }
      }));

    g.selectAll("*").remove(); // clear old map

    // Draw country outlines
    g.selectAll("path")
      .data(countries)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("fill", d => (d.properties.data ? regionColors[d.properties.data.region] || "#ccc" : "#eee"))
      .attr("stroke", "#666")
      .attr("stroke-width", 0.5);

    g.selectAll("circle")
      .data(countries.filter(d => d.properties.data))
      .enter()
      .append("circle")
      .attr("transform", d => `translate(${d.properties.x},${d.properties.y})`)
      .attr("r", d => Math.sqrt(+d.properties.data.population) / 1000)
      .attr("fill", "white")
      .attr("opacity", 0.8);
    
    function highlightPoints(points) {
      g.selectAll("circle")
        .attr("stroke", null)
        .attr("stroke-width", 0)
        .attr("opacity", 0.8)
        .filter(d => points.map(d => d ? d.code : null).includes(d.properties.code))
        .raise()
        .attr("stroke", "#000")
        .attr("stroke-width", 1.5)
        .attr("opacity", 1);
    }

    highlightPoints([selected, hovered]);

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
  }

  return (year) => drawMap(data.filter(d => d.year === year));
}
