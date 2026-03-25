# Document Title

```text
opencode-canvas/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI pipeline
├── nix/
│   ├── frontend.nix               # devenv frontend tasks
│   ├── backend.nix                # devenv backend tasks
│   └── testing.nix                # devenv testing tasks
├── docs/                          # Project detail documentation
├── src/
│   ├── lib/
│   │   ├── demoData.js            # Mock data for ?demo=true
│   │   ├── graphUtils.js          # DAG to linear history traversal
│   │   ├── graphUtils.test.js     # Vitest suite for graph logic (omitted for brevity)
│   │   ├── layout.js              # Dagre auto-layout engine
│   │   ├── opencode.js            # OpenCode API wrapper (fetch/stream)
│   │   └── opencode.test.js       # Vitest suite for API wrapper (omitted for brevity)
│   ├── routes/
│   │   ├── +layout.svelte         # Global layout wrapper
│   │   ├── +page.svelte           # Main Spatial Canvas UI (Desktop + Mobile)
│   │   ├── ChatNode.svelte        # Standard AI/User message node
│   │   ├── FileNode.svelte        # Drag-and-drop / Upload file context node
│   │   └── ModifierNode.svelte    # Constraint/Hint/Context node
│   ├── app.css                    # Global mobile viewport reset styles
│   ├── app.html                   # HTML template with mobile meta tags
│   └── index.ts                   # OpenCode Node.js Plugin Entry (Express)
├── devenv.nix                     # Main Nix orchestrator
├── devenv.yaml                    # Nix inputs
├── package.json                   # NPM manifest (with plugin metadata)
├── renovate.json                  # Automated dependency updates
├── svelte.config.js               # Svelte configuration (Static Adapter)
├── tsconfig.plugin.json           # Dedicated TS config for the Node backend
└── README.md                      # Project documentation
```
