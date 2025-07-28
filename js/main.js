// main.js

// Define margin for svg
const margin = { top: 32, bottom: 64, left: 64, right: 32 };

const scenes = [

{ // Title
  title: `
# The Demographic Transition Model

An Interactive Visualization 
by&nbsp;Benjamin&nbsp;Darnell
`
},


{ // World Population Distribution
  title: `### Where Do People Live?`,
  caption: `
Over the last half-century, the global population has grown dramatically—from around 2.5 billion in 1950 to over 8 billion today. But this growth has not been evenly distributed.

Some regions, particularly in Africa and South Asia, have seen explosive population increases, while others, like Europe, have remained relatively stable or even declined.
`,
  controls: true,
  render: () => {
    loadMapData({
      data: "data/charts/scatterplots/population.csv", 
      geographies: "data/world-atlas/countries-110m.json",
    }, (data, geographies) => {
      let drawMap = createMap(data, geographies);
      createYearSlider(drawMap, 1960, 2023, 2018);
    });
  }
},

{ // Population Growth Over Time
  title: `### Population Growth Over Time`,
  caption: `
Why have some countries grown so rapidly while others have grown slowly or even declined?

The answer lies in fertility and mortality rates—shaped by economics, health, education, and policy.

This discrepancy forms the foundation of what's known as the **Demographic Transition Model**.
`,
  controls: true,
  render: () => {
    loadMapData({
      data: "data/charts/scatterplots/population.csv", 
      geographies: "data/world-atlas/countries-110m.json",
    }, (data, geographies) => {
      let drawMap = createMap(data, geographies);
      createYearSlider(drawMap, 1960, 2023, 2018);
    });
  }
},

{ // Age Structure and Growth
  title: `### USA Population Pyramid`,
  caption: `
A country’s growth rate is influenced heavily by the structure of its population.

In a **population pyramid**, the population is divided by age and sex. Younger populations with wide bases suggest high growth, while older populations with narrow bases suggest low or negative growth.

Watch how cohorts age over time—see the bars "drift" upwards as people grow older.
`,
  controls: true,
  render: () => {
    loadPopulationData("data/charts/pyramids.csv", (data) => {
      const filtered = data.filter(d => d.code === "USA");
      let drawPopulationPyramid = createPopulationPyramid(filtered, {
        title: "USA Population Pyramid",
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},

{ // Comparing Pyramids: Nigeria
  title: `### Nigeria Population Pyramid`,
  caption: `
Compare Nigeria’s population pyramid with that of the U.S.

Nigeria has one of the youngest populations in the world. The broad base of the pyramid shows that a large share of the population is under age 15.

This structure leads to rapid population growth, as each generation is larger than the one before.

High fertility rates and improvements in child survival mean Nigeria’s population will likely double in the coming decades.
`,
  controls: true,
  render: () => {
    loadPopulationData("data/charts/pyramids.csv", (data) => {
      const filtered = data.filter(d => d.code === "NGA");
      let drawPopulationPyramid = createPopulationPyramid(filtered, {
        title: "Nigeria Population Pyramid"
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},

{ // Comparing Pyramids: Japan
  title: `### Japan Population Pyramid`,
  caption: `
On the opposite end of the spectrum are countries like Japan.

Japan has one of the oldest populations in the world. The pyramid is narrow at the bottom and wide at the top—meaning fewer young people and many elderly.

This structure reflects decades of low fertility and high life expectancy.

As the population shrinks and ages, challenges emerge: a shrinking workforce, rising healthcare costs, and fewer young people to support the old.
`,
  controls: true,
  render: () => {
    loadPopulationData("data/charts/pyramids.csv", (data) => {
      const filtered = data.filter(d => d.code === "JPN");
      let drawPopulationPyramid = createPopulationPyramid(filtered);
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},

{
  title: `### Russia Population Pyramid`,
  caption: ``,
  controls: true,
  render: () => {
    loadPopulationData("data/charts/pyramids.csv", (data) => {
      const filtered = data.filter(d => d.code === "RUS");
      let drawPopulationPyramid = createPopulationPyramid(filtered, {
        title: "Russia Population Pyramid"
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},


{ // Birth and Death Rates Over Time
  title: `### The Demographic Transition

Countries typically progress through four stages of demographic transition:
`,
  caption: `
<!-- -->

- **Stage 1**: High birth and death rates, resulting in low natural growth

- **Stage 2**: Falling death rate (due to health improvements), leading to increasing population growth

<!-- -->

- **Stage 3**: Falling birth rate (due to declining fertility), leading to slowing population growth

- **Stage 4**: Low birth and death rates, causing population to stabilize

`,
  render: () => {
    loadLineChartData("data/charts/scatterplots/population.csv", (data, series) => {
      createLineChart(data.filter(d => d.code === "OMN"), { 
        series: {x: series[0], ys: [series[2], series[3], series[4]]},
        labels: {x: series[0], ys: ["Birth rate, crude", "Death rate, crude", "Natural change rate, crude"], y: "Rate (per 1,000 people)"},
        colors: ["tomato", "steelblue", "goldenrod"]
      });
    });
  }
},


{ // Cross-Country Comparison
  title: `### Global Patterns in Demographic Transition`,
  caption: `
Each point is a country.

Notice how most countries follow a downward curve over time—from the upper-left (high birth/death) to the lower-right (low birth/death).

Some countries transition earlier or faster—why?
`,
  controls: true,
  render: () => {
    loadScatterplotData("data/charts/scatterplots/population.csv", (data, series) => {
      let drawScatterplot = createScatterplot(data, {
        series: {year: series[0], r: series[1], x: series[2], y: series[3]},
        domain: {x: [0, 60], y: [0, 45]},
      });
      createYearSlider(drawScatterplot, 1960, 2023, 2018);
    });
  }
},

{ // What Influences the Transition?
  title: `### What Drives Demographic Change?`,
  caption: `
A variety of factors shape demographic transitions:

- **Income**: As GDP per capita rises, birth rates tend to fall.
- **Health**: Improved healthcare lowers death rates.
- **Education**: Especially female education correlates with smaller families.
- **Urbanization** and **family planning access** also play key roles.

But income alone isn’t destiny—policies and culture matter too.
`,
  controls: true,
  render: () => {
    loadScatterplotData("data/charts/scatterplots/fertility-income.csv", (data, series) => {
      let drawScatterplot = createScatterplot(data, {
        series: {year: series[0], r: series[1], x: series[2], y: series[3]},
        domain: {x: [0, 9], y: [100, 200000]},
        logScale: {x: false, y: true},
      });
      createYearSlider(drawScatterplot, 1960, 2023, 2018);
    });
  }
},

{ // Predicting the Future
  title: `### What Lies Ahead?`,
  caption: `
The world population is still growing—but the rate is slowing.


Many countries are approaching zero or even negative growth.

What will the global population look like in 2100?

- Which countries will grow?
- Which will shrink?
- How will aging populations impact society?
`,
  render: () => {},
},

]
