import { describe, expect, it } from "vitest";
import { isNixStorePluginRoot, canLoadHardlinkedPluginFiles } from "./hardlink-policy.js";

const nixEnv: NodeJS.ProcessEnv = { OPENCLAW_NIX_MODE: "1" };

describe("plugin hardlink policy", () => {
  it("can load bundled plugin files even when hardlinked", () => {
    expect(
      canLoadHardlinkedPluginFiles({
        origin: "bundled",
        rootDir: "/tmp/plugin",
        env: {},
      }),
    ).toBe(true);
  });

  it("does not load hardlinked external plugin files by default", () => {
    expect(
      canLoadHardlinkedPluginFiles({
        origin: "config",
        rootDir: "/tmp/plugin",
        env: {},
      }),
    ).toBe(false);
  });

  it("does not treat OPENCLAW_NIX_MODE as enough by itself", () => {
    expect(
      canLoadHardlinkedPluginFiles({
        origin: "config",
        rootDir: "/tmp/plugin",
        env: nixEnv,
      }),
    ).toBe(false);
  });

  it.runIf(process.platform !== "win32")(
    "can load hardlinked external plugin files only when Nix mode loads from the Nix store",
    () => {
      expect(isNixStorePluginRoot("/nix/store/abc-openclaw-plugin")).toBe(true);
      expect(isNixStorePluginRoot("/tmp/nix/store/abc-openclaw-plugin")).toBe(false);
      expect(
        canLoadHardlinkedPluginFiles({
          origin: "config",
          rootDir: "/nix/store/abc-openclaw-plugin",
          env: nixEnv,
        }),
      ).toBe(true);
    },
  );
});
