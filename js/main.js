// main.js

// Define margin for svg
const margin = { top: 32, bottom: 48, left: 64, right: 32 };

const scenes = [


{ // title screen
  title: `
# The Demographic Transition

An Interactive Visualization by Benjamin Darnell
`},


{ // scene 1
  title: `
# Birth rate vs Death rate

## Birth rate vs Death rate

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
    loadScatterplotData("data/charts/scatterplots/births-deaths.csv", (data, series) => {
      let drawScatterplot = createScatterplot(data, {
        series: series,
        domain: {x: [0, 60], y: [0, 45]},
        title: "Scatterplot 1"
      });
      createYearSlider(drawScatterplot, 1960, 2023, 2018);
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
    loadScatterplotData("data/charts/scatterplots/fertility-income.csv", (data, series) => {
      let drawScatterplot = createScatterplot(data, {
        series: series,
        domain: {x: [0, 9], y: [100, 200000]},
        logScale: {x: false, y: true},
        title: "Scatterplot 2",
      });
      createYearSlider(drawScatterplot, 1960, 2023, 2018);
    });
  }
},


{
  title: `### USA Population Pyramid`,
  caption: `
This is a population pyramid.

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet.

Aliquam erat volutpat. Nunc eleifend leo vitae magna. In id erat non orci commodo lobortis. Proin neque massa.
`,
  render: () => {
    loadPopulationData("data/charts/pyramids/USA.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data, {
        title: "USA Population Pyramid",
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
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
    loadPopulationData("data/charts/pyramids/NGA.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data, {
        title: "Nigeria Population Pyramid"
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},


{
  title: `### Russia Population Pyramid`,
  caption: ``,
  render: () => {
    loadPopulationData("data/charts/pyramids/RUS.csv", (data) => {
      let drawPopulationPyramid = createPopulationPyramid(data, {
        title: "Nigeria Population Pyramid"
      });
      createYearSlider(drawPopulationPyramid, 1960, 2023, 2018);
    });
  },
},


]

// ### Welcome to the Narrative

// This is an **interactive visualization**.

// - Use the arrow keys to move
// - Or click the buttons below
