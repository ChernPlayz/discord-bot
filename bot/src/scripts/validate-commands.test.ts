import { describe, it, expect } from "vite-plus/test";
import { validateCommands } from "./validate-commands";

describe("Discord slash commands", () => {
  it("validates all commands without errors", async () => {
    const isValid = await validateCommands();
    expect(isValid).toBe(true);
  });
});