// main.js

// Define margin for svg
const margin = { top: 50, right: 100, bottom: 75, left: 100 };

const scenes = [

  { // title screen
    title: `
# The Demographic Transition

## An Interactive Visualization by Benjamin Darnell
`,
  },

  { // scene 1
    title: `
### Birth rate vs Death rate
`,
    caption: `
This is a scatterplot.

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet.

Aliquam erat volutpat. Nunc eleifend leo vitae magna. In id erat non orci commodo lobortis. Proin neque massa.

Fusce suscipit libero eget elit. Nullam sapien sem, ornare ac, nonummy non, lobortis a, enim. Pellentesque habitant morbi.

Ut pulvinar tellus vitae justo. Pellentesque dapibus suscipit ligula. Donec posuere augue in quam. Etiam vel tortor sodales.
`,
    render: () => {
      d3.csv("data/charts/scatterplots/births-deaths.csv").then(rawData => {
        // Get the final two column names
        const series = {
          x: rawData.columns[rawData.columns.length - 2],
          y: rawData.columns[rawData.columns.length - 1],
        }
  
        // Map the data with dynamic keys
        let data = rawData.map(d => ({
          country: d["Country Name"],
          code: d["Country Code"],
          year: +d["Year"],
          x: +d[series.x],
          y: +d[series.y]
        }));

        let updater = drawScatterplot(data, {
          series: series,
          domain: {x: [0, 60], y: [0, 60]},
          title: "Scatterplot 1"
        });
  
        createYearSlider(updater, 1960, 2023, 2018);
      });
    }
  },

  { // scene 2
    title: `
### Fertility vs GDP
`,
    caption: `
This is a scatterplot.

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet.

Aliquam erat volutpat. Nunc eleifend leo vitae magna. In id erat non orci commodo lobortis. Proin neque massa.
`,
    render: () => {
      d3.csv("data/charts/scatterplots/fertility-income.csv").then(rawData => {
        // Get the final two column names
        const series = {
          x: rawData.columns[rawData.columns.length - 2],
          y: rawData.columns[rawData.columns.length - 1],
        }
  
        // Map the data with dynamic keys
        const data = rawData.map(d => ({
          country: d["Country Name"],
          code: d["Country Code"],
          year: +d["Year"],
          x: +d[series.x],
          y: +d[series.y]
        }));
      
        let updater = drawScatterplot(data, {
          series: series,
          // domain: {x: [0, 60], y: [0, 60]},
          title: "Scatterplot 2",
        });
  
        createYearSlider(updater, 1960, 2023, 2018);
      });
    }
  },

  { // scene 3
    title: `
### USA Population Pyramid
`,
    caption: `
This is a population pyramid.

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet.

Aliquam erat volutpat. Nunc eleifend leo vitae magna. In id erat non orci commodo lobortis. Proin neque massa.
`,
    render: () => {
      d3.csv("data/charts/pyramids/USA.csv", d => ({
        country: d["Country Name"],
        code: d["Country Code"],
        sex: d["Sex"],
        ages: d["Ages"],
        year: +d["Year"],
        population: +d["Population"]
      })).then(data => {
        let updater = drawPopulationPyramid(data, {
          title: "USA Population Pyramid"
        });
        createYearSlider(updater, 1960, 2023, 2018);
      })
    },
  },

  { // scene 4
    title: ``,
    caption: `
### Nigeria Population Pyramid

This is a population pyramid.

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet.

Aliquam erat volutpat. Nunc eleifend leo vitae magna. In id erat non orci commodo lobortis. Proin neque massa.
`,
    render: () => {
      d3.csv("data/charts/pyramids/NGA.csv", d => ({
        country: d["Country Name"],
        code: d["Country Code"],
        sex: d["Sex"],
        ages: d["Ages"],
        year: +d["Year"],
        population: +d["Population"]
      })).then(data => {
        let updater = drawPopulationPyramid(data, {
          title: "Nigeria Population Pyramid"
        });
        createYearSlider(updater, 1960, 2023, 2018);
      })
    },
  },

]

// ### Welcome to the Narrative

// This is an **interactive visualization**.

// - Use the arrow keys to move
// - Or click the buttons below
