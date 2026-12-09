import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 4000);

createApp().listen(port, (error) => {
  if (error) {
    if ("code" in error && error.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use, probably by another copy of the API.\n` +
          `Stop it (lsof -ti:${port} | xargs kill) or run on another port with PORT=<port>.`,
      );
      process.exit(1);
    }
    throw error;
  }
  console.log(`CycleWise API listening on http://localhost:${port}`);
});
