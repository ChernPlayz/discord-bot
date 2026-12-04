import fs from "node:fs";
import path from "node:path";

export default (dir: string, foldersOnly: boolean = false): string[] => {
  if (!fs.existsSync(dir)) {
    console.error(`Directory does not exist at ${dir}`);
    process.exit(1);
  }

  const fileNames: string[] = [];
  const files = fs.readdirSync(dir, { withFileTypes: true });

  for (const file of files) {
    const filePath = path.join(dir, file.name);

    if (foldersOnly) {
      // Look for folders only inside the directory
      if (file.isDirectory()) {
        fileNames.push(filePath);
      }
    } else {
      // Look for files only inside the directory
      if (file.isFile()) {
        fileNames.push(filePath);
      }
    }
  }

  return fileNames;
};