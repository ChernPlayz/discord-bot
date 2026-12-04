import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vite-plus/test";
import getAllFiles from "@/utils/getAllFiles";

async function validateCommands() {
  const cmdsDir = path.join(__dirname, "../commands");
  let hasErrors = false;
  let cmdCount = 0;
  let skippedCount = 0;

  const topLevelFiles = getAllFiles(cmdsDir, false);
  const categories = getAllFiles(cmdsDir, true);

  let allFiles: string[] = [...topLevelFiles];
  for (const categoryDir of categories) {
    const categoryFiles = getAllFiles(categoryDir, false);
    allFiles.push(...categoryFiles);
  }

  allFiles = allFiles.filter((file) => file.endsWith(".ts") || file.endsWith(".js"));

  console.log(`Validating ${allFiles.length} command files`);

  for (const file of allFiles) {
    try {
      const fileURL = pathToFileURL(file).href;
      const cmdModule = await import(fileURL);
      const cmd = cmdModule.default?.data || cmdModule.data;

      if (!cmd) {
        console.error(`${path.basename(file)}: Missing data`);
        skippedCount++;
        continue;
      }

      if (typeof cmd.toJSON !== "function") {
        console.error(`${path.basename(file)}: Exported 'data' lack toJSON() method`);
        hasErrors = true;
        continue;
      }

      const jsonPayload = cmd.toJSON();

      if (!jsonPayload.name || !jsonPayload.description) {
        console.error(`${jsonPayload.name || file}: Missing command name or description`);
        hasErrors = true;
        continue;
      }

      if (jsonPayload.options) {
        for (const option of jsonPayload.options) {
          if (!option.name || !option.description) {
            console.error(
              `Command '/${jsonPayload.name}': Option '${option.name || "unknown"}' is missing a description`,
            );
            hasErrors = true;
          }
        }
      }

      cmdCount++;
      console.log(`Validated /${jsonPayload.name}`);
    } catch (error) {
      console.error(`Failed parsing ${path.basename(file)}:\n${error}`);
      hasErrors = true;
    }
  }

  if (hasErrors) {
    console.error(`\nCommand validation failed! Fix the errors above.`);
  } else {
    console.log(`\n${cmdCount} command(s) passed, ${skippedCount} subcommand(s) skipped`);
  }

  expect(hasErrors).toBe(false);
}

test("validate commands", validateCommands);