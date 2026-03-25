{
  pkgs,
  lib,
  config,
  inputs,
  ...
}:
{
  imports = [
    ./nix/frontend.nix
    ./nix/backend.nix
    ./nix/testing.nix
  ];

  packages = [ pkgs.jq ];

  scripts.opencode-profile.exec = ''
    ocx oc -p personal
  '';

  enterShell = ''
    echo -e "\033[34m\033[1m⚙️ OpenCode Spatial Canvas Environment\033[0m"
    echo "Run 'devenv tasks run frontend:build' to compile."
    echo "Run 'devenv up' to start the dev servers concurrently."
    echo "------------------------------------------------------"
  '';
}
