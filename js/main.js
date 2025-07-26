// main.js

// Define margin for svg
const margin = { top: 32, bottom: 48, left: 64, right: 32 };

const scenes = [

{ // Title
  title: `
# The Demographic Transition Model

An Interactive Visualization 
by&nbsp;Benjamin&nbsp;Darnell
`
},


{ // Birth and Death Rates Over Time
  title: `### The Demographic Transition`,
  caption: `
Countries typically progress through four stages of demographic transition:

- **Stage 1**: High birth and death rates → population stable
- **Stage 2**: Death rates fall (due to health improvements), birth rates stay high → population growth
- **Stage 3**: Birth rates begin to fall
- **Stage 4**: Both low birth and death rates → population stabilizes or declines

Each stage reflects deeper shifts in society, such as industrialization, urbanization, and education.
`,
  render: () => {
    loadLineChartData("data/charts/scatterplots/births-deaths.csv", (data, series) => {
      let drawLineChart = createLineChart(data.filter(d => d.code === "USA"), { 
        series: { x: series[0], y: series[1] }
      });
      // createYearSlider(drawScatterplot, 1960, 2023, 2018);
    });
  }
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
      data: "data/charts/scatterplots/births-deaths.csv", 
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
      data: "data/charts/scatterplots/births-deaths.csv", 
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
    loadPopulationData("data/charts/pyramids/USA.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data, {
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
    loadPopulationData("data/charts/pyramids/NGA.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data, {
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
    loadPopulationData("data/charts/pyramids/JPN.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data);
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},

{
  title: `### Russia Population Pyramid`,
  caption: ``,
  controls: true,
  render: () => {
    loadPopulationData("data/charts/pyramids/RUS.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data, {
        title: "Nigeria Population Pyramid"
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},

// line chart

{ // Cross-Country Comparison
  title: `### Global Patterns in Demographic Transition`,
  caption: `
Each point is a country.

Notice how most countries follow a downward curve over time—from the upper-left (high birth/death) to the lower-right (low birth/death).

Some countries transition earlier or faster—why?
`,
  controls: true,
  render: () => {
    loadScatterplotData("data/charts/scatterplots/births-deaths.csv", (data, series) => {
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
