{ pkgs, ... }:
{
  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_22;
    npm.enable = true;
  };

  packages = [
    pkgs.vitejs
  ];

  tasks = {
    "frontend:install" = {
      exec = "npm install";
      before = [ "devenv:enterShell" ];
    };
    "frontend:build" = {
      exec = "npm run build && npx tsc -p tsconfig.plugin.json";
      after = [ "frontend:install" ];
    };
  };
  processes.frontend.exec = "npm run dev";
}
