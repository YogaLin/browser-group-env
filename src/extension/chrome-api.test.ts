import { afterEach, describe, expect, it, vi } from "vitest";
import { createBindingForCurrentTabGroup } from "./chrome-api";

describe("chrome api helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates a tab group for the active ungrouped tab before creating a binding", async () => {
    const activeTab = {
      id: 11,
      windowId: 7,
      groupId: -1,
      url: "https://example.com/preview"
    };
    const query = vi.fn(async (queryInfo: chrome.tabs.QueryInfo) => {
      if (queryInfo.active) {
        return [activeTab];
      }
      if (queryInfo.groupId === 42 && queryInfo.windowId === 7) {
        return [{ ...activeTab, groupId: 42 }];
      }
      return [];
    });
    const group = vi.fn(async () => 42);
    const update = vi.fn(async () => ({
      id: 42,
      windowId: 7,
      title: "Preview Env",
      color: "blue"
    }));

    vi.stubGlobal("chrome", {
      tabs: { query, group },
      tabGroups: {
        TAB_GROUP_ID_NONE: -1,
        query: vi.fn(async () => []),
        update,
        get: vi.fn(async () => ({
          id: 42,
          windowId: 7,
          title: "Preview Env",
          color: "blue"
        }))
      }
    });

    const binding = await createBindingForCurrentTabGroup("env-1", "Preview Env");

    expect(group).toHaveBeenCalledWith({ tabIds: 11 });
    expect(update).toHaveBeenCalledWith(42, { title: "Preview Env" });
    expect(binding).toMatchObject({
      groupKey: "chrome:7:42",
      envId: "env-1",
      chromeGroupId: 42,
      windowId: 7,
      title: "Preview Env",
      color: "blue",
      lastSeenTabUrls: ["https://example.com/preview"]
    });
  });
});
