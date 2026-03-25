import type { Plugin } from "@opencode-ai/plugin";
import express from "express";
import path from "path";

export const CanvasChatPlugin: Plugin = async (ctx) => {
  const app = express();
  const staticPath = path.join(__dirname, "../build");
  app.use(express.static(staticPath));
  app.listen(4321, () => console.log(`\n🎨 Spatial Canvas UI running at http://localhost:4321\n`));
  return { name: "opencode-canvas-chat" };
};
