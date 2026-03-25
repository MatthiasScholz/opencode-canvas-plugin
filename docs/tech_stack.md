# Tech Stack

## Vite

[Vite](https://vite.dev) (French for "fast", pronounced "veet")
is a modern frontend build tool created by Evan You. 
We are using it under the hood in our SvelteKit project to make the development experience 
incredibly fast.


### Lightning-Fast Dev Server

When we run `npm run dev`, Vite spins up a local web server. Unlike older tools like Webpack 
that rebuild the entire application every time we save a file, Vite uses native ES modules 
in the browser. It only updates the exact file we just changed. This is called Hot Module 
Replacement (HMR), and it makes the UI updates appear instantly on the screen.

### Production Bundling

When we run `npm run build`, Vite takes all our Svelte components, JavaScript files, and CSS, 
and optimizes them for the real world. It minifies the code, splits it into smaller chunks, 
and ensures the app loads as fast as possible for the end user. It uses a tool called Rollup 
under the hood to do this heavy lifting.

### Framework Support

Vite supports a massive ecosystem of plugins. In our project, SvelteKit uses a Vite plugin to 
understand `.svelte` files and compile them into standard HTML, CSS, and JavaScript that the 
browser can actually read.

In short, Vite is the engine that takes our raw, human-readable code and serves it to the 
browser—both during active development and when compiling the final production-ready app.

