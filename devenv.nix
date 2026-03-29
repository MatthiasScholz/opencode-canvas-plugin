{
  pkgs,
  lib,
  config,
  inputs,
  ...
}:
{
  # TODO Make configurable
  # NOTE optional - configure the opencode profile to be used
  env.OPENCODE_CONFIG_DIR = "~/.config/opencode/profiles/personal";
  env.OPENCODE_PORT = "53066";
  env.OPENCODE_DASHBOARD_PORT = "53051";

  # Define the single source of truth for the backend port
  env.VITE_OPENCODE_PORT = "8001";

  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_22;
    npm.enable = true;
  };

  packages = [
    pkgs.jq
    pkgs.vitejs
  ];

  scripts.opencode-profile.exec = ''
    ocx oc -p personal
  '';

  tasks = {
    "backend:plugin" = {
      exec = "node dist/index.js";
      after = [ "frontend:build" ];
    };
  };

  # Custom script to safely upgrade to the bleeding edge
  scripts.update-deps.exec = ''
    echo "Scanning registry for the newest package versions..."

    # Use npx to run it without globally installing it
    npx npm-check-updates -u

    echo "Installing updated packages..."
    npm install

    echo "Running strict TypeScript checks against new versions..."
    npm run check

    echo "✅ Update complete."
  '';

  processes.backend.exec = "opencode serve --port ${config.env.VITE_OPENCODE_PORT}";
  processes.frontend.exec = "npm run dev";

  tasks = {
    "frontend:install" = {
      exec = "npm install --include=dev";
      before = [ "devenv:enterShell" ];
    };
    "frontend:build" = {
      exec = "npm run build && npx tsc -p tsconfig.plugin.json";
      after = [ "frontend:install" ];
    };
    "frontend:dev" = {
      exec = "npm run dev";
      after = [ "frontend:install" ];
    };

    "test:unit" = {
      exec = "npm run test";
      after = [ "frontend:install" ];
      before = [ "devenv:enterTest" ];
    };
    "test:watch" = {
      exec = "npm run test:watch";
      after = [ "frontend:install" ];
    };
  };

  enterShell = ''
    echo -e "\033[34m\033[1m⚙️ OpenCode Spatial Canvas Environment\033[0m"
    echo "Run 'devenv tasks run frontend:build' to compile."
    echo "Run 'devenv up' to start the dev servers concurrently."
    echo "------------------------------------------------------"
  '';
}
