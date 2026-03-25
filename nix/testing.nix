{ pkgs, ... }:
{
  tasks = {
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
}
