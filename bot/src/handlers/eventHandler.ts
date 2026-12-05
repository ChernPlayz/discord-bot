import path from "node:path";
import { Events, type Client, type ClientEvents } from "discord.js";
import getAllFiles from "@/utils/getAllFiles";

const VALID_EVENTS = new Set<string>(Object.values(Events));

function isClientEvent(event: string): event is keyof ClientEvents {
  return VALID_EVENTS.has(event);
}

export default (client: Client) => {
  const eventFolders: string[] = getAllFiles(path.join(__dirname, "..", "events"), true);

  for (const eventFolder of eventFolders) {
    const eventFiles: string[] = getAllFiles(eventFolder).filter(
      (file) => file.endsWith(".js") && !file.endsWith(".d.ts"),
    );
    eventFiles.sort((a, b) => a.localeCompare(b));

    const eventName: string = path.basename(eventFolder);
    if (!isClientEvent(eventName)) {
      console.warn(`[EventHandler] Skipping invalid event folder: ${eventName}`);
      continue;
    }

    client.on(eventName, (...args: unknown[]) => {
      void (async () => {
        try {
          for (const eventFile of eventFiles) {
            const eventModule = require(eventFile);
            const eventFunction = eventModule.default || eventModule;

            if (typeof eventFunction !== "function") {
              console.warn(`[EventHandler] File at ${eventFile} does not export a valid function.`);
              continue;
            }

            await eventFunction(client, ...args);
          }
        } catch (error) {
          console.error(`[EventHandler] Error in event ${eventName}: ${error}`);
        }
      })();
    });
  }
};