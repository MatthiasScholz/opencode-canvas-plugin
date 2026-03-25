# System Design Document: OpenCode Spatial Canvas Plugin

**Version:** 1.1.0

## Executive Summary & Objectives

The OpenCode Spatial Canvas Plugin provides a non-linear, visual interface for interacting with 
Large Language Models via OpenCode. By replacing the traditional linear chat feed with a Directed 
Acyclic Graph (DAG), users can branch conversations, visually inject modular context, and route 
specific prompts to specialized AI agents.

**Primary Objectives:**
* Facilitate non-linear, multi-path reasoning without losing context.
* Maintain strict 1:1 synchronization with OpenCode's backend session architecture.
* Deliver a responsive, mobile-optimized experience for touch devices.
* Ensure 100% reproducible builds and streamlined CI/CD via Nix (`devenv`).
* Provide seamless export to local knowledge bases (Obsidian).

## System Architecture

The application utilizes a cleanly separated Client-Server Architecture operating entirely on 
local hardware.

* **Backend Environment:** OpenCode (`opencode serve`) acts as the local headless REST/SSE API, 
  handling LLM inference, agent routing, and tool execution.
* **Frontend Application:** A SvelteKit Single Page Application (SPA) utilizing `@xyflow/svelte` 
  (Svelte Flow) for rendering the 2D infinite canvas and managing DAG state.
* **Integration Layer:** A Node.js/Express wrapper (`src/index.ts`) that serves the compiled 
  SvelteKit static assets and registers the UI as a native OpenCode plugin.

## Core Data Structures

State is managed reactively via Svelte stores (`nodes`, `edges`).

**Node Schema (`ChatNode | FileNode | ModifierNode`):**

```typescript
interface CanvasNode {
  id: string;               // Unique ID
  type: string;             // 'chat', 'file', or 'modifier'
  position: { x, y };       // Calculated dynamically by Dagre
  data: {
    role: 'user' | 'assistant' | 'system';
    content: string;        // Text, markdown, or file contents
    sessionId: string;      // The underlying OpenCode backend session ID
    agent?: string;         // E.g., 'architect', 'coder'
    mode?: string;          // E.g., 'chat', 'plan'
    modifierType?: string;  // 'constraint', 'hint', 'context'
    filename?: string;      // Present only on 'file' nodes
  }
}
```

## Feature Specifications

### The Spatial DAG & Context Traversal

* **Concept:** A single visual graph contains multiple divergent conversation paths, mapped to 
  linear backend sessions.
* **Implementation:** When branching, `buildHistoryPath()` traverses backward up the edges to 
  collect the linear history leading to that specific node. It calls `POST /api/sessions` to spin 
  up a new OpenCode session seeded with this history.

### Auto-Layout & Navigation

* **Concept:** Nodes position themselves without overlapping, and the camera follows the action.
* **Implementation:** The `dagre` library recalculates graph geometry top-to-bottom (`TB`) when 
  nodes are added. A `focusNode()` utility hooks into Svelte Flow to animate the camera 
  (`setCenter`) and apply CSS selection states. Keyboard navigation (`ArrowUp`/`ArrowDown`) 
  traverses the DAG programmatically.

### Streaming Markdown & Syntax

* **Concept:** Fast, readable LLM responses with syntax highlighting.
* **Implementation:** Server-Sent Events (SSE) stream text into the Svelte reactive state. The 
  `marked` library, configured with `highlight.js`, provides synchronous syntax highlighting 
  (`atom-one-dark`) before Svelte touches the DOM, preventing rendering glitches.

### Modular Context & Agent Routing

* **Modifiers & Files:** Users can attach local files (via native file pickers) or specific system 
  modifiers (Constraints, Hints). The traversal algorithm formats these into system prompts 
  (`[CONSTRAINT]: ...`) to heavily weight the LLM's attention.
* **Routing:** `GET /api/agents` populates dynamic UI selectors. Prompts are routed to specific 
  models via the `POST` payload.

### Slash Commands & Interception

* **Concept:** Execute OpenCode CLI commands directly from the canvas.
* **Implementation:** Typing `/` triggers an autocomplete menu. If selected, the prompt bypasses 
  the LLM, executes via `POST /api/sessions/{id}/command`, and renders the result as a localized 
  "System" node.

### Mobile-First Responsive UX

* **Viewport Lockdown:** `app.html` enforces `user-scalable=no` and CSS disables 
  `overscroll-behavior`. This prevents browser bounce and pull-to-refresh conflicts with canvas 
  panning.
* **Bottom Sheet UI:** Desktop toolbars are condensed into a mobile-friendly action button (`➕`) 
  that triggers a sliding Bottom Sheet modal, preserving screen real estate for the graph and 
  virtual keyboard.

### Interactive Demo Mode

* **Implementation:** Appending `?demo=true` intercepts the initialization lifecycle, bypassing 
  OpenCode API checks to load a hardcoded complex DAG (`demoData.js`). Allows instant UX testing.

## DevOps & CI/CD Pipeline

The project guarantees "Works on My Machine" reliability by utilizing Nix via `devenv`.

### Reproducible Toolchain
* Node.js, npm, and system packages are strictly pinned in `devenv.nix`.
* The configuration is modularized into `nix/frontend.nix`, `nix/backend.nix`, and 
  `nix/testing.nix` for domain separation.

### Task Graph Execution
`devenv tasks` orchestrates the build lifecycle via a DAG:
* `frontend:build` automatically waits for `frontend:install`.
* `test:unit` automatically runs before `devenv:enterTest`.
* Local dev environments spin up concurrently via `devenv up`.

### Automated Quality Assurance
* **Testing:** `vitest` unit tests validate the complex DAG-to-Linear `buildHistoryPath` algorithm 
  and mock the OpenCode API endpoints.
* **CI:** GitHub Actions (`.github/workflows/ci.yml`) utilizes the Cachix Nix installer to run 
  `devenv test` on every PR and push.
* **Dependency Updates:** A `renovate.json` bot automatically opens PRs and automerges 
  non-breaking minor/patch updates for core libraries (Svelte Flow, Marked) if the CI tests pass.

## Packaging & Distribution

### Dual Compilation Strategy

The repository contains two distinct build targets to function as an OpenCode plugin:
1. **Frontend (`vite build`):** SvelteKit compiles the SPA into static HTML/JS/CSS inside the 
   `build/` directory using `@sveltejs/adapter-static`.
2. **Backend (`tsc`):** A dedicated `tsconfig.plugin.json` strictly compiles the Node.js Express 
   wrapper (`src/index.ts`) into the `dist/` folder, ignoring all Svelte/DOM types.

### NPM Publishing Manifest

The `package.json` is optimized for registry publication:
* The `files` array strictly limits the payload to `dist/`, `build/`, and documentation.
* `@opencode-ai/plugin` is declared as a `peerDependency` to prevent bundle bloat and version 
  conflicts on the host machine.
