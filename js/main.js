// main.js

// Load each dataset and return as promise.
function loadDatasets(loaders = []) {
  return Promise.all(
    Object.keys(loaders).map(key =>
      new Promise(resolve => {
        loaders[key](data => resolve([key, data]));
      })
    )
  ).then(results => Object.fromEntries(results));
}

const sceneManager = new SceneManager()
.addScene({ // Title
  title: `
# The Demographic Transition Model

An Interactive Visualization 
by&nbsp;Benjamin&nbsp;Darnell
`
})
.addScene({ // World Population Distribution
  caption: `
### Where Do People Live?

<div class="columns">

Over the last half-century, the global population has grown dramatically, increasing from around 3 billion in 1960 to over 8 billion today. However, this growth has not been evenly distributed.

Some regions, particularly in Africa and South Asia, have seen explosive population increases, while others, like Europe, have remained relatively stable or even declined.

</div>
`,
  controls: false,
  render: (datasets) => {
    const regions = datasets.regionData.regions;
    createLineChart({
      title: "Population by Region",
      data: datasets.regionData.data.filter(d => d.series === "Population, total"),
      series: {x: regions[0], ys: regions.slice(1)},
      labels: {x: regions[0], ys: regions.slice(1), y: "Population (in millions)"},
      axisFormat: {x: d3.format("d"), y: d => d / 1e6},
      domain: {x: [1960, 2024], y: [1e7, 1e10]},
      logScale: {x: false, y: true},
      colors: regions.slice(1).map(region => datasets.regionColors[region]),
    });
  }
})
.addScene({ // Population Growth Over Time
  caption: `
### Population Growth Over Time

<div class="columns">

The rate of population growth can be seen via a metric called **fertility rate**, defined as the average number of children born to a woman over her lifetime.

Since each generation requires slightly more than two children to replace both parents (to account for gender imbalance and child mortality), the threshold of 2.1 children per woman is called replacement level.

Notice that across most nations, fertility starts high and decreases over time. This effect, as well as its causes and characteristics are the basis for the **Demographic Transition Model**, which describes the typical stages countries go through as they develop.

*Drag the slider to see how the map changes over time.*

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.populationData.series;
    const fertilityColor = d3.scaleDiverging()
      .domain([0, 2, 10])  // low, midpoint (2), high
      .interpolator(t => d3.interpolateRdYlBu(1 - t));  // or your own function
    const drawMap = createMap({
      data: datasets.populationData.data, 
      geographies: datasets.geographies, 
      series: {year: series[0], size: series[1], color: series[6]},
      labels: {year: "Year", size: "Population", color: "Fertility Rate"},
      colorScale: fertilityColor,
      regionColors: datasets.regionColors
    });
    const stopScene = createYearSlider(drawMap, 1960, 2023);
    return stopScene;
  }
})
.addScene({ // Birth and Death Rates Over Time
  caption: `
Let's look at a specific country and observe how its birth and death rates evolve over time. Countries typically progress through four stages of demographic transition:

<!-- -->

<div class="columns">

- **Stage 1**: In pre-industrial societies, death rates and birth rates are high and roughly in balance.

- **Stage 2**: As a country starts developing, death rates drop quickly due to improvements in increase life expectancy and reduced disease, leading to a large increase in population growth.

<!-- -->

- **Stage 3**: Birth rates fall due to declining fertility, causing population growth to slow down.

- **Stage 4**: In developed countries, there are low birth rates and low death rates, and the population levels off.

</div>
`,
  render: (datasets) => {
    const series = datasets.populationData.series;
    createLineChart({
      title: "Oman: Birth rate, Death rate, and Natural change",
      data: datasets.populationData.data.filter(d => d.code === "OMN"),
      series: {x: series[0], ys: [series[2], series[3], series[4]]},
      labels: {x: series[0], ys: ["Birth rate", "Death rate", "Natural change"], y: "Rate (per 1,000 people)"},
      colors: ["tomato", "steelblue", "goldenrod"],
    });
  }
})
.addScene({ // Age Structure and Growth
  caption: `
### USA Population Pyramid

<div class="columns">

A country’s growth rate is influenced heavily by the structure of its population.

In a **population pyramid**, the population is divided by age and sex. Younger populations with wide bases suggest high growth, while older populations with narrow bases suggest low or negative growth.

Watch how cohorts age over time—see the bars "drift" upwards as people grow older.

</div>
`,
  controls: true,
  render: (datasets) => {
    const drawPopulationPyramid = createPopulationPyramid({
      data: datasets.pyramidData.filter(d => d.code === "USA"),
      title: "USA Population Pyramid",
    });
    const stopScene = createYearSlider(drawPopulationPyramid, 1960, 2023);
    return stopScene;
  },
})
.addScene({ // Comparing Pyramids: Nigeria
  caption: `
### Nigeria Population Pyramid

<div class="columns">

Compare Nigeria’s population pyramid with that of the U.S.

Nigeria has one of the youngest populations in the world. The broad base of the pyramid shows that a large share of the population is under age 15.

This structure leads to rapid population growth, as each generation is larger than the one before.

High fertility rates and improvements in child survival mean Nigeria’s population will likely double in the coming decades.

</div>
`,
  controls: true,
  render: (datasets) => {
    const drawPopulationPyramid = createPopulationPyramid({
      data: datasets.pyramidData.filter(d => d.code === "NGA"),
      title: "Nigeria Population Pyramid"
    });
    const stopScene = createYearSlider(drawPopulationPyramid, 1960, 2023);
    return stopScene;
  },
})
.addScene({ // Comparing Pyramids: Japan
  caption: `
### Japan Population Pyramid

<div class="columns">

On the opposite end of the spectrum are countries like Japan.

Japan has one of the oldest populations in the world. The pyramid is narrow at the bottom and wide at the top—meaning fewer young people and many elderly.

This structure reflects decades of low fertility and high life expectancy.

As the population shrinks and ages, challenges emerge: a shrinking workforce, rising healthcare costs, and fewer young people to support the old.

</div>
`,
  controls: true,
  render: (datasets) => {
    const drawPopulationPyramid = createPopulationPyramid({
      data: datasets.pyramidData.filter(d => d.code === "JPN"),
      title: "Japan Population Pyramid",
    });
    const stopScene = createYearSlider(drawPopulationPyramid, 1960, 2023);
    return stopScene;
  },
})
.addScene({ // Cross-Country Comparison
  caption: `
### Global Patterns in Demographic Transition

<div class="columns">

Each point is a country.

Notice how most countries follow a downward curve over time—from the upper-left (high birth/death) to the lower-right (low birth/death).

Some countries transition earlier or faster—why?

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.populationData.series;
    const drawScatterplot = createScatterplot({
      title: "Birth rate vs Death rate",
      data: datasets.populationData.data,
      regionColors: datasets.regionColors,
      series: {year: series[0], r: series[1], x: series[2], y: series[3]},
      domain: {x: [0, 60], y: [0, 45]},
    });
    const stopScene = createYearSlider(drawScatterplot, 1960, 2023);
    return stopScene;
  }
})
.addScene({ // What Influences the Transition?
  caption: `
### What Drives Demographic Change?

<div class="columns">

A variety of factors shape demographic transitions:

- **Income**: As GDP per capita rises, birth rates tend to fall.
- **Health**: Improved healthcare lowers death rates.
- **Education**: Especially female education correlates with smaller families.
- **Urbanization** and **family planning access** also play key roles.

But income alone isn’t destiny—policies and culture matter too.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const drawScatterplot = createScatterplot({
      title: "Fertility rate vs GDP per capita",
      data: datasets.fertilityData.data,
      regionColors: datasets.regionColors, 
      series: {year: series[0], r: series[1], x: series[2], y: series[3]},
      domain: {x: [0, 9], y: [100, 200000]},
      logScale: {x: false, y: true},
    });
    const stopScene = createYearSlider(drawScatterplot, 1960, 2023);
    return stopScene;
  }
})
.addScene({ // Predicting the Future
  caption: `
### What Lies Ahead?

<div class="columns">

The world population is still growing—but the rate is slowing.

Many countries are approaching zero or even negative growth.

What will the global population look like in 2100?

- Which countries will grow?
- Which will shrink?
- How will aging populations impact society?

</div>
`,
  render: () => {},
});



loadDatasets({
  geographies: onLoad => d3.json("data/geographies/natural-earth/countries.topo.json").then(data =>
    onLoad({
      ...data, objects: {
        countries: {
          ...data.objects.countries, 
          geometries: data.objects.countries.geometries.map(g => ({
            ...g, properties: {
              name: g.properties.NAME,
              code: g.properties.ISO_A3 !== "-99" ? g.properties.ISO_A3 : g.properties.ADM0_A3,
              center: [g.properties.LABEL_X, g.properties.LABEL_Y],
            }
          }))
        }
      }
    })
  ),

  regionColors: onLoad => d3.csv("data/wdi_data/region_colors.csv").then(colorData => 
    onLoad(Object.fromEntries(colorData.map(d => [d.Region, d.Color.trim()])))
  ),

  pyramidData: onLoad => d3.csv("data/charts/pyramids.csv").then(data => 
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
    })))
  ),

  populationData: onLoad => d3.csv("data/charts/populations.csv").then(data => {
    const series = data.columns.slice(4, data.columns.length);
    onLoad({
      series: series,
      data: data.map(d => ({
        country: d["Country Name"],
        code: d["Country Code"],
        region: d["Region"],
        values: Object.fromEntries(series.map(series => [series, +d[series]]))
      })),
    });
  }),

  fertilityData: onLoad => d3.csv("data/charts/fertility.csv").then(data => {
    const series = data.columns.slice(4, data.columns.length);
    onLoad({
      series: series,
      data: data.map(d => ({
        country: d["Country Name"],
        code: d["Country Code"],
        region: d["Region"],
        values: Object.fromEntries(series.map(series => [series, +d[series]]))
      })),
    });
  }),

  regionData: onLoad => d3.csv("data/charts/regions.csv").then(data => {
    const regions = data.columns.slice(2, data.columns.length);
    onLoad({
      regions: regions,
      data: data.map(d => ({
        series: d["Series"],
        values: Object.fromEntries(regions.map(region => [region, +d[region]]))
      })),
    });
  })
}).then(datasets => {
  console.log("Data loaded!");
  sceneManager.datasets = datasets;

  d3.select("#prev-button").on("click", () => { sceneManager.prevScene() });
  d3.select("#next-button").on("click", () => { sceneManager.nextScene() });
  d3.select("#start-button").on("click", () => { sceneManager.setScene(1) });

  // Navigate between scenes using the arrow keys
  d3.select(window).on("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sceneManager.nextScene();
    } else if (event.key === "ArrowRight") { 
      event.preventDefault();
      sceneManager.nextScene();
    } else if (event.key === "ArrowLeft") { 
      event.preventDefault();
      sceneManager.prevScene();
    } else if (event.key === " ") {
      event.preventDefault();
      d3.select("#play-button").node()?.click();
    }
  });
})

// When the window loads, render the title scene
d3.select(window).on("load", () => {
  console.log("Window loaded!");
  sceneManager.setScene(0);
});
