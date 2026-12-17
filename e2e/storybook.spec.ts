import fs from "node:fs";
import path from "node:path";
import { expect, test, type APIResponse } from "@playwright/test";

async function readJsonPayload<T>(response: APIResponse): Promise<T> {
  // SAFETY: Static Storybook and `/r/*.json` build endpoints return structured JSON matching `T`.
  return (await response.json()) as T;
}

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

    await page.goto("/?path=/docs/introduction--docs&globals=locale:en;theme:light");
    await expect(previewFrame.getByRole("heading", { name: "Jolio" })).toBeVisible();
    await expect(previewFrame.getByText("Mode A: Pure Registry Distribution")).toBeVisible();
    await expect(previewFrame.getByText("62 base-nova base UI components")).toBeVisible();
    await expect(previewFrame.getByText("8 AI & code components")).toBeVisible();

    await page.goto("/?path=/docs/introduction--docs&globals=locale:zh;theme:dark");
    await expect(previewFrame.getByText("架构设计（Mode A：纯源码分发）")).toBeVisible();
    await expect(previewFrame.locator("html")).toHaveClass(/dark/);

    await page.goto("/?path=/docs/installation--docs&globals=locale:en;theme:light");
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

    await page.goto("/?path=/docs/hooks-overview--docs&globals=locale:en;theme:light");
    await expect(previewFrame.getByRole("heading", { name: "Hooks Overview" })).toBeVisible();
    await expect(previewFrame.getByText("useModal", { exact: true }).first()).toBeVisible();

    await page.goto("/?path=/docs/hooks-usemodal-useconfirm--docs&globals=locale:en;theme:light");
    await expect(
      previewFrame.getByRole("heading", { name: "useModal & useConfirm" }),
    ).toBeVisible();
    await expect(previewFrame.getByText("beforeOpen", { exact: true }).first()).toBeVisible();
    await expect(previewFrame.getByText("afterClose", { exact: true }).first()).toBeVisible();

    await previewFrame.getByRole("link", { name: "CMS/ProModal" }).first().click();
    await expect(
      previewFrame.getByRole("heading", { name: "ProModal", exact: true }),
    ).toBeVisible();

    await page.goto("/?path=/docs/cms-schemaform--docs&globals=locale:zh;theme:light");
    await expect(
      previewFrame.getByRole("heading", { name: "SchemaForm", exact: true }),
    ).toBeVisible();
    await expect(previewFrame.getByText("Schema 智能表单", { exact: true })).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "安装" })).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "属性与调试" })).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "示例" })).toBeVisible();
    await expect(previewFrame.getByRole("link", { name: "Hooks/useSchemaForm" })).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "稀疏 fieldsUI 覆盖" })).toBeVisible();
    await expect(
      previewFrame.getByRole("heading", { name: ".meta() 与 fieldsUI 混合覆盖" }),
    ).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "自定义业务字段注册" })).toBeVisible();
    await expect(page.getByRole("link", { name: "稀疏 fieldsUI 覆盖" })).toBeVisible();
    await expect(page.getByRole("link", { name: "自定义业务字段注册" })).toBeVisible();
    await expect(page.getByRole("link", { name: "文档" }).first()).toBeVisible();

    await page.goto("/?path=/docs/cms-schemaform--docs&globals=locale:en;theme:light");
    await expect(
      previewFrame.getByRole("heading", { name: "SchemaForm", exact: true }),
    ).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "Installation" })).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "Props & Controls" })).toBeVisible();
    await expect(previewFrame.getByRole("heading", { name: "Examples" })).toBeVisible();
    await expect(
      previewFrame.getByRole("heading", { name: "Sparse Fields UI Override" }),
    ).toBeVisible();
    await expect(
      previewFrame.getByRole("heading", { name: "Meta With Fields UI Override" }),
    ).toBeVisible();
    await expect(
      previewFrame.getByRole("heading", { name: "Custom Business Widgets" }),
    ).toBeVisible();
    await expect(previewFrame.getByText(/Single-mode Zod v4 form builder/).first()).toBeVisible();

    await page.goto("/?path=/docs/ui-button--docs&globals=locale:zh;theme:light");
    await expect(previewFrame.getByRole("heading", { name: "Button", exact: true })).toBeVisible();
    await expect(previewFrame.getByText("按钮", { exact: true }).first()).toBeVisible();
    await expect(previewFrame.getByText(/无障碍按钮原语/).first()).toBeVisible();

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

    const registryJson = await readJsonPayload<{
      name: string;
      items: Array<{ name: string; registryDependencies?: string[] }>;
    }>(registryResponse);

    expect(registryJson.name).toBe("jolio");
    expect(registryJson.items.length).toBeGreaterThanOrEqual(73);
    expect(registryJson.items.map((item) => item.name)).toEqual(
      expect.arrayContaining([
        "theme",
        "utils",
        "date",
        "options",
        "button",
        "calendar",
        "checkbox-group",
        "dialog",
        "accordion",
        "date-picker",
        "date-time-picker",
        "data-table",
        "typography",
        "bubble",
        "pro-table",
        "row-action-bar",
        "search-form",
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

    const utilsJson = await readJsonPayload<{
      name: string;
      files: Array<{ path: string; content: string }>;
    }>(utilsResponse);

    expect(utilsJson.name).toBe("utils");
    expect(utilsJson.files.some((file) => file.path.endsWith("utils.ts"))).toBe(true);
    expect(utilsJson.files[0]?.content).toContain("export function cn");

    const themeResponse = await request.get("/r/theme.json");
    expect(themeResponse.status()).toBe(200);

    const themeJson = await readJsonPayload<{
      name: string;
      files: Array<{ path: string; content: string }>;
    }>(themeResponse);

    expect(themeJson.name).toBe("theme");
    expect(themeJson.files.some((file) => file.path.endsWith("globals.css"))).toBe(true);
    expect(themeJson.files[0]?.content).toContain("@theme inline");

    const buttonResponse = await request.get("/r/button.json");
    expect(buttonResponse.status()).toBe(200);

    const buttonJson = await readJsonPayload<{
      name: string;
      registryDependencies: string[];
      files: Array<{ path: string; content: string }>;
    }>(buttonResponse);

    expect(buttonJson.name).toBe("button");
    expect(buttonJson.registryDependencies).toContain("@jolio/utils");
    expect(buttonJson.registryDependencies).toContain("@jolio/spinner");

    const buttonFile = buttonJson.files.find((file) => file.path.endsWith("button.tsx"));
    expect(buttonFile).toBeDefined();
    expect(buttonFile?.content).toContain("@base-ui/react");
    expect(buttonFile?.content).toContain('import { cn } from "@/lib/utils"');

    const dialogResponse = await request.get("/r/dialog.json");
    expect(dialogResponse.status()).toBe(200);

    const dialogJson = await readJsonPayload<{
      name: string;
      dependencies: string[];
      registryDependencies: string[];
      files: Array<{ path: string; content: string }>;
    }>(dialogResponse);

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

    const dateJson = await readJsonPayload<{
      name: string;
      dependencies?: string[];
      files: Array<{ path: string; content: string }>;
    }>(dateResponse);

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

      const itemJson = await readJsonPayload<{
        name: string;
        dependencies?: string[];
        registryDependencies?: string[];
      }>(itemResponse);

      expect(itemJson.name).toBe(itemName);
      expect(itemJson.dependencies ?? []).not.toContain("date-fns");
      expect(itemJson.dependencies ?? []).not.toContain("react-day-picker");
      expect(itemJson.registryDependencies ?? []).toEqual(
        expect.arrayContaining([...expectedDeps]),
      );
    }

    const bubbleResponse = await request.get("/r/bubble.json");
    expect(bubbleResponse.status()).toBe(200);

    const bubbleJson = await readJsonPayload<{
      name: string;
      categories?: string[];
      files: Array<{ path: string; target?: string }>;
    }>(bubbleResponse);

    expect(bubbleJson.name).toBe("bubble");
    expect(bubbleJson.categories).toEqual(["ai"]);
    expect(bubbleJson.files[0]?.target).toBe("@components/ai/bubble.tsx");

    const searchFormResponse = await request.get("/r/search-form.json");
    expect(searchFormResponse.status()).toBe(200);

    const searchFormJson = await readJsonPayload<{
      name: string;
      categories?: string[];
      registryDependencies?: string[];
      files: Array<{ path: string; target?: string }>;
    }>(searchFormResponse);

    expect(searchFormJson.name).toBe("search-form");
    expect(searchFormJson.categories).toEqual(["cms"]);
    expect(searchFormJson.files.map((file) => file.target)).toEqual([
      "@components/cms/search-form/controls.tsx",
      "@components/cms/search-form/index.tsx",
      "@components/cms/search-form/types.ts",
      "@components/cms/search-form/utils.ts",
    ]);
    expect(searchFormJson.registryDependencies ?? []).toEqual(
      expect.arrayContaining([
        "@jolio/badge",
        "@jolio/button",
        "@jolio/combobox",
        "@jolio/date",
        "@jolio/date-picker",
        "@jolio/date-time-picker",
        "@jolio/input",
        "@jolio/label",
        "@jolio/select",
        "@jolio/switch",
        "@jolio/tooltip",
        "@jolio/use-animated-icon",
        "@jolio/utils",
      ]),
    );

    const proTableResponse = await request.get("/r/pro-table.json");
    expect(proTableResponse.status()).toBe(200);

    const proTableJson = await readJsonPayload<{
      name: string;
      categories?: string[];
      dependencies?: string[];
      registryDependencies?: string[];
      files: Array<{ path: string; target?: string }>;
    }>(proTableResponse);

    expect(proTableJson.name).toBe("pro-table");
    expect(proTableJson.categories).toEqual(["cms"]);
    expect(proTableJson.dependencies ?? []).toEqual(
      expect.arrayContaining(["@tanstack/react-table", "lucide-react"]),
    );
    expect(proTableJson.registryDependencies ?? []).toEqual(
      expect.arrayContaining([
        "@jolio/badge",
        "@jolio/button",
        "@jolio/checkbox",
        "@jolio/date",
        "@jolio/dropdown-menu",
        "@jolio/empty",
        "@jolio/pagination",
        "@jolio/popover",
        "@jolio/row-action-bar",
        "@jolio/scroll-area",
        "@jolio/search-form",
        "@jolio/select",
        "@jolio/separator",
        "@jolio/skeleton",
        "@jolio/spinner",
        "@jolio/table",
        "@jolio/tooltip",
        "@jolio/utils",
      ]),
    );
    expect(proTableJson.files.map((file) => file.target)).toEqual(
      expect.arrayContaining([
        "@components/cms/pro-table/index.tsx",
        "@components/cms/pro-table/pro-table.tsx",
        "@components/cms/pro-table/types.ts",
      ]),
    );

    const rowActionBarResponse = await request.get("/r/row-action-bar.json");
    expect(rowActionBarResponse.status()).toBe(200);

    const rowActionBarJson = await readJsonPayload<{
      name: string;
      categories?: string[];
      dependencies?: string[];
      registryDependencies?: string[];
      files: Array<{ path: string; target?: string }>;
    }>(rowActionBarResponse);

    expect(rowActionBarJson.name).toBe("row-action-bar");
    expect(rowActionBarJson.categories).toEqual(["cms"]);
    expect(rowActionBarJson.dependencies ?? []).toEqual(expect.arrayContaining(["lucide-react"]));
    expect(rowActionBarJson.registryDependencies ?? []).toEqual(
      expect.arrayContaining(["@jolio/button", "@jolio/dropdown-menu", "@jolio/utils"]),
    );
    expect(rowActionBarJson.files.map((file) => file.target)).toEqual(
      expect.arrayContaining([
        "@components/cms/row-action-bar/index.tsx",
        "@components/cms/row-action-bar/row-action-bar.tsx",
      ]),
    );
  });

  test("indexes UI, AI, and CMS component stories in built /index.json matching registry directories", async ({
    request,
  }) => {
    const readSlugs = (group: string) =>
      fs
        .readdirSync(path.resolve(process.cwd(), `registry/default/${group}`), {
          withFileTypes: true,
        })
        .flatMap((entry) => {
          if (entry.isFile() && entry.name.endsWith(".tsx")) {
            return [entry.name.replace(/\.tsx$/, "")];
          }

          if (
            entry.isDirectory() &&
            fs.existsSync(
              path.resolve(process.cwd(), `registry/default/${group}`, entry.name, "index.tsx"),
            )
          ) {
            return [entry.name];
          }

          return [];
        })
        .sort();

    const uiSlugs = readSlugs("ui");
    const aiSlugs = readSlugs("ai");
    const cmsSlugs = readSlugs("cms");

    expect(uiSlugs).toHaveLength(62);
    expect(aiSlugs).toHaveLength(8);
    expect(cmsSlugs.length).toBeGreaterThanOrEqual(1);
    expect(cmsSlugs).toContain("search-form");

    const indexResponse = await request.get("/index.json");
    expect(indexResponse.status()).toBe(200);

    const indexJson = await readJsonPayload<{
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
    }>(indexResponse);

    expect(indexJson.v).toBeGreaterThanOrEqual(5);

    const groupChecks = [
      { prefix: "UI/", slugs: uiSlugs },
      { prefix: "AI/", slugs: aiSlugs },
      { prefix: "CMS/", slugs: cmsSlugs },
    ];

    for (const { prefix, slugs } of groupChecks) {
      const groupEntries = Object.values(indexJson.entries).filter((entry) =>
        entry.title.startsWith(prefix),
      );

      const uniqueTitles = new Set(groupEntries.map((entry) => entry.title));
      expect(uniqueTitles.size).toBe(slugs.length);

      for (const slug of slugs) {
        const normalizedTitle = `${prefix.toLowerCase()}${slug.replaceAll("-", "")}`;

        const matchingEntries = groupEntries.filter(
          (entry) => entry.title.toLowerCase() === normalizedTitle,
        );

        expect(
          matchingEntries.length,
          `Missing Storybook entries for ${prefix}${slug}`,
        ).toBeGreaterThanOrEqual(2);
        expect(
          matchingEntries.some((entry) => entry.type === "story"),
          `Missing story entry for ${prefix}${slug}`,
        ).toBe(true);
        expect(
          matchingEntries.some((entry) => entry.type === "docs"),
          `Missing docs entry for ${prefix}${slug}`,
        ).toBe(true);
      }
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

    const indexJson = await readJsonPayload<{
      entries: Record<string, { id: string; title: string; type: "story" | "docs" }>;
    }>(indexResponse);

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
      "UI/Tag", // Data Display
      "UI/Tree", // Data Display
      "UI/Typography", // Data Display
      "AI/CodeBlock", // AI Components
      "CMS/FileUpload", // CMS Components
      "CMS/ProDescriptions", // CMS Components
      "CMS/ProModal", // CMS Components
      "CMS/ProTable", // CMS Components
      "CMS/RowActionBar", // CMS Components
      "CMS/SchemaForm", // CMS Components
      "CMS/SearchForm", // CMS Components
      "CMS/TreeSelect", // CMS Components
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
