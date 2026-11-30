import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

test.describe("Storybook static site and registry endpoints", () => {
  test("renders Introduction, Button, Dialog, and Accordion docs without uncaught errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    const previewFrame = page.frameLocator("#storybook-preview-iframe");

    await page.goto("/?path=/docs/introduction--docs");
    await expect(previewFrame.getByRole("heading", { name: "Jolio" })).toBeVisible();
    await expect(previewFrame.getByText("Mode A: Pure Registry Distribution")).toBeVisible();
    await expect(previewFrame.getByText("67 base-nova UI components")).toBeVisible();

    await page.goto("/?path=/docs/installation--docs");
    await expect(previewFrame.getByRole("heading", { name: "Installation" })).toBeVisible();
    await expect(previewFrame.getByText("AnimateUIProvider").first()).toBeVisible();

    await page.goto("/?path=/docs/ui-button--docs");
    await expect(previewFrame.getByRole("heading", { name: "Button", exact: true })).toBeVisible();
    await expect(previewFrame.getByRole("button", { name: "Save changes" }).first()).toBeVisible();

    await page.goto("/?path=/docs/ui-dialog--docs");
    await expect(previewFrame.getByRole("heading", { name: "Dialog", exact: true })).toBeVisible();
    await expect(previewFrame.getByRole("button", { name: "Open dialog" }).first()).toBeVisible();

    await page.goto("/?path=/docs/ui-accordion--docs");
    await expect(
      previewFrame.getByRole("heading", { name: "Accordion", exact: true }),
    ).toBeVisible();
    await expect(
      previewFrame.getByRole("button", { name: "What is Mode A registry distribution?" }).first(),
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports real browser interaction and Tailwind v4 styling on Button story", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    await page.goto("/iframe.html?id=ui-button--interactive&viewMode=story");

    const activeButton = page.getByRole("button", { name: "Submit action" });
    const disabledButton = page.getByRole("button", { name: "Locked action" });

    await expect(activeButton).toBeVisible();
    await expect(activeButton).toBeEnabled();
    await expect(disabledButton).toBeVisible();
    await expect(disabledButton).toBeDisabled();

    // Verify Tailwind v4 theme token (--color-primary: #171717 -> rgb(23, 23, 23)) is active.
    await expect(activeButton).toHaveCSS("background-color", "rgb(23, 23, 23)");

    await activeButton.click();
    await expect(activeButton).toBeFocused();

    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    await expect(activeButton).toBeFocused();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports animated Dialog open and close interactions in Chromium", async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    await page.goto("/iframe.html?id=ui-dialog--default&viewMode=story");

    const trigger = page.getByRole("button", { name: "Open dialog" });
    await expect(trigger).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await trigger.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Edit workspace profile" })).toBeVisible();
    await expect(
      dialog.getByText("Update the display name and visibility settings for your Jolio workspace."),
    ).toBeVisible();

    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Re-open and close via Escape key.
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports animated Accordion expand and collapse interactions in Chromium", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    await page.goto("/iframe.html?id=ui-accordion--default&viewMode=story");

    const firstTrigger = page.getByRole("button", {
      name: "What is Mode A registry distribution?",
    });
    const secondTrigger = page.getByRole("button", {
      name: "How does Animate UI integrate with Base UI?",
    });

    const secondPanelText =
      "Jolio pairs headless @base-ui/react primitives with @animate-ui/react and motion for accessible, interruptible enter and exit animations.";

    await expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "false");

    await secondTrigger.click();
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(secondPanelText)).toBeVisible();

    await secondTrigger.focus();
    await page.keyboard.press("Enter");
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByText(secondPanelText)).toHaveCount(0);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("serves valid static registry JSON endpoints under /r/", async ({ request }) => {
    const registryResponse = await request.get("/r/registry.json");
    expect(registryResponse.status()).toBe(200);
    const registryJson = (await registryResponse.json()) as {
      name: string;
      items: Array<{ name: string; registryDependencies?: string[] }>;
    };
    expect(registryJson.name).toBe("jolio");
    expect(registryJson.items.length).toBeGreaterThanOrEqual(73);
    expect(registryJson.items.map((item) => item.name)).toEqual(
      expect.arrayContaining([
        "theme",
        "utils",
        "date",
        "button",
        "calendar",
        "dialog",
        "accordion",
        "date-picker",
        "date-time-picker",
        "data-table",
        "typography",
      ]),
    );

    // Every local registryDependency across all items must use the @jolio/* namespace.
    for (const item of registryJson.items) {
      for (const dep of item.registryDependencies ?? []) {
        expect(dep).toMatch(/^@jolio\//);
      }
    }

    const utilsResponse = await request.get("/r/utils.json");
    expect(utilsResponse.status()).toBe(200);
    const utilsJson = (await utilsResponse.json()) as {
      name: string;
      files: Array<{ path: string; content: string }>;
    };
    expect(utilsJson.name).toBe("utils");
    expect(utilsJson.files.some((file) => file.path.endsWith("utils.ts"))).toBe(true);
    expect(utilsJson.files[0]?.content).toContain("export function cn");

    const themeResponse = await request.get("/r/theme.json");
    expect(themeResponse.status()).toBe(200);
    const themeJson = (await themeResponse.json()) as {
      name: string;
      files: Array<{ path: string; content: string }>;
    };
    expect(themeJson.name).toBe("theme");
    expect(themeJson.files.some((file) => file.path.endsWith("globals.css"))).toBe(true);
    expect(themeJson.files[0]?.content).toContain("@theme inline");

    const buttonResponse = await request.get("/r/button.json");
    expect(buttonResponse.status()).toBe(200);
    const buttonJson = (await buttonResponse.json()) as {
      name: string;
      registryDependencies: string[];
      files: Array<{ path: string; content: string }>;
    };
    expect(buttonJson.name).toBe("button");
    expect(buttonJson.registryDependencies).toContain("@jolio/utils");

    const buttonFile = buttonJson.files.find((file) => file.path.endsWith("button.tsx"));
    expect(buttonFile).toBeDefined();
    expect(buttonFile?.content).toContain("@base-ui/react");
    expect(buttonFile?.content).toContain('import { cn } from "@/lib/utils"');

    const dialogResponse = await request.get("/r/dialog.json");
    expect(dialogResponse.status()).toBe(200);
    const dialogJson = (await dialogResponse.json()) as {
      name: string;
      dependencies: string[];
      registryDependencies: string[];
      files: Array<{ path: string; content: string }>;
    };
    expect(dialogJson.name).toBe("dialog");
    expect(dialogJson.dependencies).toEqual(
      expect.arrayContaining(["@animate-ui/react", "motion", "@base-ui/react"]),
    );
    expect(dialogJson.registryDependencies).toEqual(
      expect.arrayContaining(["@jolio/button", "@jolio/utils"]),
    );
    const dialogFile = dialogJson.files.find((file) => file.path.endsWith("dialog.tsx"));
    expect(dialogFile).toBeDefined();
    expect(dialogFile?.content).toContain("@animate-ui/react/primitives/base-ui/dialog");

    const dateResponse = await request.get("/r/date.json");
    expect(dateResponse.status()).toBe(200);
    const dateJson = (await dateResponse.json()) as {
      name: string;
      dependencies?: string[];
      files: Array<{ path: string; content: string }>;
    };
    expect(dateJson.name).toBe("date");
    expect(dateJson.dependencies ?? []).toContain("dayjs");
    expect(dateJson.dependencies ?? []).not.toContain("date-fns");
    expect(dateJson.dependencies ?? []).not.toContain("react-day-picker");

    for (const [itemName, expectedDeps] of [
      ["calendar", ["@jolio/button", "@jolio/date", "@jolio/utils"]],
      [
        "date-picker",
        ["@jolio/button", "@jolio/calendar", "@jolio/date", "@jolio/popover", "@jolio/utils"],
      ],
      [
        "date-time-picker",
        [
          "@jolio/button",
          "@jolio/calendar",
          "@jolio/date",
          "@jolio/popover",
          "@jolio/scroll-area",
          "@jolio/utils",
        ],
      ],
    ] as const) {
      const itemResponse = await request.get(`/r/${itemName}.json`);
      expect(itemResponse.status()).toBe(200);
      const itemJson = (await itemResponse.json()) as {
        name: string;
        dependencies?: string[];
        registryDependencies?: string[];
      };
      expect(itemJson.name).toBe(itemName);
      expect(itemJson.dependencies ?? []).not.toContain("date-fns");
      expect(itemJson.dependencies ?? []).not.toContain("react-day-picker");
      expect(itemJson.registryDependencies ?? []).toEqual(
        expect.arrayContaining([...expectedDeps]),
      );
    }
  });

  test("indexes all 67 UI component stories in built /index.json matching registry/default/ui", async ({
    request,
  }) => {
    const uiDir = path.resolve(process.cwd(), "registry/default/ui");
    const uiSlugs = fs
      .readdirSync(uiDir)
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => file.replace(/\.tsx$/, ""))
      .sort();

    expect(uiSlugs).toHaveLength(67);

    const indexResponse = await request.get("/index.json");
    expect(indexResponse.status()).toBe(200);

    const indexJson = (await indexResponse.json()) as {
      v: number;
      entries: Record<
        string,
        {
          id: string;
          title: string;
          name: string;
          type: "story" | "docs";
          importPath?: string;
        }
      >;
    };

    expect(indexJson.v).toBeGreaterThanOrEqual(5);

    const uiEntries = Object.values(indexJson.entries).filter((entry) =>
      entry.title.startsWith("UI/"),
    );
    const uniqueTitles = new Set(uiEntries.map((entry) => entry.title));
    expect(uniqueTitles.size).toBe(67);

    for (const slug of uiSlugs) {
      const normalizedTitle = `ui/${slug.replaceAll("-", "")}`;
      const matchingEntries = uiEntries.filter(
        (entry) => entry.title.toLowerCase() === normalizedTitle,
      );
      expect(
        matchingEntries.length,
        `Missing Storybook entries for ${slug}`,
      ).toBeGreaterThanOrEqual(2);
      expect(
        matchingEntries.some((entry) => entry.type === "story"),
        `Missing story entry for ${slug}`,
      ).toBe(true);
      expect(
        matchingEntries.some((entry) => entry.type === "docs"),
        `Missing docs entry for ${slug}`,
      ).toBe(true);
    }
  });

  test("renders representative stories across all 6 component categories without errors", async ({
    page,
    request,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    const indexResponse = await request.get("/index.json");
    expect(indexResponse.status()).toBe(200);
    const indexJson = (await indexResponse.json()) as {
      entries: Record<string, { id: string; title: string; type: "story" | "docs" }>;
    };

    const representativeTitles = [
      "UI/Card", // General & Layout
      "UI/Field", // Forms & Inputs
      "UI/Select", // Forms & Inputs
      "UI/DatePicker", // Forms & Inputs
      "UI/DateTimePicker", // Forms & Inputs
      "UI/Toast", // Feedback & Overlays
      "UI/Tabs", // Navigation & Menus
      "UI/Chart", // Data Display
      "UI/DataTable", // Data Display
      "UI/Typography", // Data Display
      "UI/CodeBlock", // AI, Code & Specialized
    ];

    for (const title of representativeTitles) {
      const firstStory = Object.values(indexJson.entries).find(
        (entry) => entry.title === title && entry.type === "story",
      );
      expect(firstStory, `Missing story entry for ${title}`).toBeDefined();

      await page.goto(`/iframe.html?id=${firstStory!.id}&viewMode=story`);
      await expect(page.locator("#storybook-root")).toBeVisible();
      await expect(page.locator("#storybook-root")).not.toBeEmpty();
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
