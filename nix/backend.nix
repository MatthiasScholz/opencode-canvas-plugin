{ pkgs, ... }:
{
  tasks = {
    "backend:plugin" = {
      exec = "node dist/index.js";
      after = [ "frontend:build" ];
    };
  };

  # TODO Make configurable
  # NOTE optional - configure the opencode profile to be used
  env.OPENCODE_CONFIG_DIR = "~/.config/opencode/profiles/personal";
  processes.backend.exec = "opencode serve --port 8001";
}
