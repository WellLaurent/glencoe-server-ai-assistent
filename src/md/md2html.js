const markdown = require('markdown').markdown;
const pretty = require('pretty');

const CSS_STYLES_FONT_FACES = `
@font-face {
  font-family: "Fira Sans";
  font-weight: 300;
  src: url("/webapp/FiraSans-Light.ttf") format("truetype");
}

@font-face {
  font-family: "Fira Sans";
  font-weight: 500;
  src: url("/webapp/FiraSans-Medium.ttf") format("truetype");
}
`;

const CSS_STYLES = `
html, body {
  margin: 0;
  padding: 0;
}

html {
  font-family: "Fira Sans", -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif;
  font-weight: 300;
  color: #3C3C3C;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

h1, h2, h3, h4, h5, h6 {
  font-weight: 500;
  font-size: 1rem;
}

h1 {
  font-size: 1.4rem;
  color: #FF2262;
  text-transform: uppercase;
  letter-spacing: 1pt;
}

h2 {
  font-size: 1.2rem;
}

strong {
  font-weight: 500;
}

em {
  font-style: italic;
}

pre,
code {
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", "Liberation Mono", monospace;
  font-weight: normal;
}

pre {
  border-left: 1px solid #3C3C3C;
  margin-left: 0.6rem;
  padding-left: 0.6rem;
}

img {
  display: block;
  width: 100%;
  margin: 0 auto;
}

a {
  text-underline-position: under;
}

@media screen {
  body {
    padding: 3rem;
  }
}

@page {
  margin: 22.5mm;
}

@media print {
  html {
    font-size: 75%;
  }
}
`;

const CSS_STYLES_PRINT = `
html {
  font-size: 55%;
}
`;

exports.md2html = function (markdownText, config = null) {
  return pretty(`
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1.0" />
        <title>Glencoe${config && config.title ? `: ${config.title}` : ''}</title>
        ${config && config.print ? '<link href="https://fonts.googleapis.com/css?family=Fira+Sans:300,500" rel="stylesheet" />' : `<style>${CSS_STYLES_FONT_FACES}</style>`}
        <style>${CSS_STYLES}</style>
        ${config && config.print ? `<style>${CSS_STYLES_PRINT}</style>` : ''}
      </head>
      <body>${markdown.toHTML(markdownText)}</body>
    </html>`, { ocd: true });
};
