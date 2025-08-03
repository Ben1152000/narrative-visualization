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
    });
    const stopScene = createYearSlider(drawMap, 1960, 2023);
    return stopScene;
  }
})
.addScene({ // Birth and Death Rates Over Time
  caption: `
Let's look at Nepal, a typical developing nation, and observe how its birth and death rates evolve over time. Countries typically progress through four stages of demographic transition:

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
      title: "Nepal: Birth rate, Death rate, and Natural change",
      data: datasets.populationData.data.filter(d => d.code === "NPL"),
      series: {x: series[0], ys: [series[2], series[3], series[4]]},
      labels: {x: series[0], ys: ["Birth rate", "Death rate", "Natural change"], y: "Rate (per 1,000 people)"},
      colors: ["tomato", "steelblue", "goldenrod"],
      domain: {x: [1960, 2023], y: [0, 50]},
      annotations: [
        { x: 1960, label: "Stage 1" },
        { x: 1970, label: "Stage 2: Declining Death Rate" },
        { x: 1995, label: "Stage 3: Declining Birth Rate" },
        { x: 2020, label: "Stage 4" },
      ]
    });
  }
})
.addScene({ // Age Structure and Growth
  caption: `
### The Population Pyramid

<div class="columns">

To understand each of the stages of demographic transition, we first need to examine how a population is structured by age and sex.

A **population pyramid** is a special type of bar chart that shows the number of males (on the left) and females (on the right) in each age group. Younger age groups appear at the bottom, and older ones at the top, so the shape of the pyramid reflects the dynamics of population growth.

Wider bases indicate high birth rates and a growing population. Narrower bases suggest lower fertility and slower growth.

*Use the slider to watch how the shape shifts over time as each generation ages and moves upward.*

</div>
`,
  controls: true,
  render: (datasets) => {
    const drawPopulationPyramid = createPopulationPyramid({
      data: datasets.pyramidData.filter(d => d.code === "USA"),
      title: "United States Population Pyramid",
    });
    const stopScene = createYearSlider(drawPopulationPyramid, 1960, 2023);
    return stopScene;
  },
})
.addScene({ // Comparing Pyramids: Nigeria
  caption: `
<div class="columns">

Let's now look at **Nigeria**, a country in the early stages of demographic transition.

Nigeria has one of the youngest populations in the world. The broad base of the pyramid indicates high birth rates and a large share of the population under age 15.

This structure leads to rapid population growth, as each generation is larger than the one before.

High fertility rates and continued improvements in child survival mean Nigeria's population will likely increase by a factor of 1.5x to 2x in coming decades, although fertility will continue to decline towards replacement level.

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
<div class="columns">

In contrast, **Japan** represents the later stages of demographic transition.

Japan has one of the oldest populations in the world. The pyramid is narrow at the bottom and wide at the top, meaning fewer young people and an increasing proportion of elderly.

This structure reflects decades of low fertility and high life expectancy.

As older generations age and younger ones continue to shrink, population growth slows and eventually begins to decline.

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
.addScene({ // What Drives Demographic Change?
  caption: `
### What Drives Demographic Change?

<div class="columns">

Each circle represents a country in a given year. The size of the circle reflects population, and the color shows the country's geographic region.

Countries tend to follow a path from high birth and death rates at the top-left, low rates at the bottom-right.

This trend illustrates the demographic transition in action. The path and pace vary: some countries move quickly, others remain stuck in earlier stages.

The duration and timing of the transition is determined by a number of factors, including income, health, education, and culture, which we will examine in the next few charts.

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
      fitFunction: logExpFit,
    });
    const stopScene = createYearSlider(drawScatterplot, 1960, 2023);
    return stopScene;
  }
})
.addScene({
  caption: `
<div class="columns">

As **GDP (Gross Domestic Product) per capita** increases, fertility rates tend to decrease.

Richer countries often have better access to education, healthcare, and family planning. Families also tend to have fewer children when child survival is no longer a concern.

However, the relationship isn't perfect. Some countries are far above the trendline, mostly oil and resource-rich nations where birth rates are less affected by jumps in income. Alternately, countries experiencing war or natural disasters may fall below the line since both birth rate and income are negatively impacted.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const drawScatterplot = createScatterplot({
      title: "Fertility rate vs GDP per capita",
      data: datasets.fertilityData.data,
      regionColors: datasets.regionColors, 
      series: {year: series[0], r: series[1], x: series[6], y: series[13]},
      domain: {x: [0, 9], y: [100, 200000]},
      logScale: {x: false, y: true},
      fitFunction: linearFit,
    });
    const stopScene = createYearSlider(drawScatterplot, 1960, 2023);
    return stopScene;
  }
})
.addScene({
  caption:`
<div class="columns">

In countries with high **infant mortality**, families often have more children to ensure that some survive.

As healthcare improves and child survival increases, families naturally begin to have fewer children. 

This link between health and fertility highlights the importance of investing in early-life care in developing nations.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const drawScatterplot = createScatterplot({
      title: "Fertility vs Infant mortality",
      data: datasets.fertilityData.data,
      regionColors: datasets.regionColors,
      series: {year: series[0], r: series[1], x: series[6], y: series[8]},
      domain: {x: [0, 9], y: [0, 250]},
      fitFunction: linearFit,
    });
    const stopScene = createYearSlider(drawScatterplot, 1960, 2023);
    return stopScene;
  }
})
.addScene({
  caption:`
<div class="columns">

Higher **female literacy** is strongly associated with lower fertility.

When girls stay in school longer, they tend to marry later, earn more, and have fewer children.

Ensuring access to education for people of both sexes is one of the most effective ways to shape long-term demographic outcomes.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const drawScatterplot = createScatterplot({
      title: "Fertility vs Female literacy",
      data: datasets.fertilityData.data,
      regionColors: datasets.regionColors,
      series: {year: series[0], r: series[1], x: series[6], y: series[12]},
      // domain: {x: [0, 9], y: [0, 250]},
      fitFunction: linearFit,
    });
    const stopScene = createYearSlider(drawScatterplot, 1980, 2020);
    return stopScene;
  }
})
.addScene({
  caption:`
<div class="columns">

Access to **contraceptives** allows families to control both when and how many chilren they have.

Where contraceptive access is limited, fertility rates tend to remain high.

The cause/effect relationship between these factors is less clear, since access to and prevalence of contraception is also dependent on cultural and economic factors, both of which can also influence fertility rate.

Expanding access to reproductive health services is key to enabling a helthier and more financially stable population.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const drawScatterplot = createScatterplot({
      title: "Fertility vs Contraceptive access",
      labels: {x: "Fertility rate, total (births per woman)", y: "Contraceptive prevalence (% of married women)"},
      data: datasets.fertilityData.data,
      regionColors: datasets.regionColors,
      series: {year: series[0], r: series[1], x: series[6], y: series[9]},
      domain: {x: [0, 9], y: [0, 100]},
      fitFunction: linearFit,
    });
    const stopScene = createYearSlider(drawScatterplot, 1980, 2020);
    return stopScene;
  }
})
.addScene({
  caption:`
### The Demographic Dividend

<div class="columns">

The **age dependency ratio** measures the ratio of dependents (youth and elderly) to the working age population.

When fertility rates decline, the number of young dependents falls. But since the elderly population hasn't grown yet, the total dependency ratio also drops.

This creates a **demographic dividend**, a window where countries have a large working-age population and relatively few dependents.

This age structure can unlock rapid economic growth if there are jobs, education, and infrastructure to support it.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const drawScatterplot = createScatterplot({
      title: "Age Dependency Ratio",
      data: datasets.fertilityData.data,
      regionColors: datasets.regionColors,
      series: {year: series[0], r: series[1], x: series[4], y: series[5]},
      domain: {x: [0, 120], y: [0, 50]},
      fitFunction: inverseFit,
    });
    const stopScene = createYearSlider(drawScatterplot, 1960, 2023);
    return stopScene;
  }
})
.addScene({ // Predicting the Future
  caption: `
### A Global Opportunity

<div class="columns">

However, the demographic dividend is not permanent. As life expectancy rises and fertility falls further, populations begin to age. The number of elderly dependents grows, eventually pushing the dependency ratio back up.

Some countries are already entering this phase. Others are just beginning to experience the dividend.

This map shows how dependency ratios have evolved over time, and how the timing of this transition varies around the world. 

For countries currently undergoing the transition, a low dependency ratio presents an incredible opportunity to boost incomes, and consequently, quality of life for its inhabitants. The choices countries make now will shape their future.

</div>
`,
  controls: true,
  render: (datasets) => {
    const series = datasets.fertilityData.series;
    const colorScale = d3.scaleSequential()
      .domain([20, 100])  // same domain
      .interpolator(t => d3.interpolateViridis(1 - t));
    const drawMap = createMap({
      data: datasets.fertilityData.data, 
      geographies: datasets.geographies, 
      series: {year: series[0], size: series[1], color: series[3]},
      labels: {year: "Year", size: "Population", color: "Dependency Ratio"},
      colorScale: colorScale,
    });
    const stopScene = createYearSlider(drawMap, 1960, 2023);
    return stopScene;
  }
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
