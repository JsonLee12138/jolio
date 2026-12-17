import * as React from "react";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { StoryText, useStoryLocale } from "../story-i18n";

function requireElement(el: Element | null, label = "element"): HTMLElement {
  if (!(el instanceof HTMLElement)) {
    throw new Error(`Expected ${label} to be an HTMLElement`);
  }

  return el;
}

const FRAMEWORKS: string[] = ["Next.js", "Vite", "Astro", "Remix", "Nuxt"];

const GROUPED_TOOLS = [
  {
    value: "Bundlers",
    zhLabel: "打包工具",
    items: ["Vite", "Rolldown", "Webpack"],
  },
  {
    value: "Frameworks",
    zhLabel: "前端框架",
    items: ["React", "Solid", "Svelte"],
  },
];

interface ToolGroup {
  value: string;
  zhLabel: string;
  items: string[];
}

function MultiSelectComboboxDemo() {
  const anchor = useComboboxAnchor();
  const [selected, setSelected] = useState<string[]>(["Next.js", "Vite", "Astro", "Remix"]);
  const { text } = useStoryLocale();

  return (
    <div className="w-full max-w-xs space-y-4">
      <div className="space-y-2" data-testid="chips-interactive">
        <Label htmlFor="combobox-chips-input">
          <StoryText en="Tech stack" zh="技术栈" />
        </Label>
        <Combobox items={FRAMEWORKS} multiple value={selected} onValueChange={setSelected}>
          <ComboboxChips ref={anchor}>
            <ComboboxValue>
              {(values: string[]) => (
                <>
                  {values.map((item) => (
                    <ComboboxChip key={item}>{item}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    id="combobox-chips-input"
                    placeholder={text("Add framework...", "添加框架...")}
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>
              <StoryText en="No framework found." zh="未找到匹配的框架。" />
            </ComboboxEmpty>
            <ComboboxList aria-label={text("Available frameworks", "可选框架")}>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>

      <div className="space-y-2" data-testid="chips-disabled">
        <Label htmlFor="combobox-chips-disabled">
          <StoryText en="Disabled stack" zh="已禁用技术栈" />
        </Label>
        <Combobox items={FRAMEWORKS} multiple disabled defaultValue={["Vite", "Astro"]}>
          <ComboboxChips>
            <ComboboxValue>
              {(values: string[]) => (
                <>
                  {values.map((item) => (
                    <ComboboxChip key={item}>{item}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    id="combobox-chips-disabled"
                    placeholder={text("Disabled...", "已禁用...")}
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
        </Combobox>
      </div>

      <div className="space-y-2" data-testid="chips-readonly">
        <Label htmlFor="combobox-chips-readonly">
          <StoryText en="Read-only stack" zh="只读技术栈" />
        </Label>
        <Combobox items={FRAMEWORKS} multiple readOnly defaultValue={["Vite", "Astro"]}>
          <ComboboxChips>
            <ComboboxValue>
              {(values: string[]) => (
                <>
                  {values.map((item) => (
                    <ComboboxChip key={item}>{item}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    id="combobox-chips-readonly"
                    placeholder={text("Read only...", "只读...")}
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
        </Combobox>
      </div>
    </div>
  );
}

const meta = {
  title: "UI/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          'Filterable single/multi-select combobox built on `@animate-ui/react`, [UI/Tag](?path=/docs/ui-tag--docs) removable chips, and [UI/Button](?path=/docs/ui-button--docs) (`variant="plain"`) trigger/clear slot swap. Anchor multi-chip popovers with [useComboboxAnchor](?path=/docs/hooks-utilities--docs).',
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-xs space-y-2">
        <Label htmlFor="combobox-default">
          <StoryText en="Framework" zh="框架" />
        </Label>
        <Combobox items={FRAMEWORKS} defaultValue="Vite">
          <ComboboxInput
            id="combobox-default"
            showTrigger={false}
            placeholder={text("Select a framework", "选择一个框架")}
          />
          <ComboboxContent>
            <ComboboxEmpty>
              <StoryText en="No framework found." zh="未找到匹配的框架。" />
            </ComboboxEmpty>
            <ComboboxList aria-label={text("Framework options", "框架选项")}>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    );
  },
};

export const Grouped: Story = {
  render: function GroupedStory() {
    const { isZh, text } = useStoryLocale();

    return (
      <div className="w-full max-w-xs space-y-2">
        <Label htmlFor="combobox-grouped">
          <StoryText en="Toolchain" zh="工具链" />
        </Label>
        <Combobox items={GROUPED_TOOLS}>
          <ComboboxInput
            id="combobox-grouped"
            showTrigger={false}
            placeholder={text("Search tools...", "搜索工具...")}
          />
          <ComboboxContent>
            <ComboboxEmpty>
              <StoryText en="No matching tool." zh="未找到匹配的工具。" />
            </ComboboxEmpty>
            <ComboboxList aria-label={text("Toolchain options", "工具链选项")}>
              {(group: ToolGroup, index: number) => (
                <ComboboxGroup key={group.value} items={group.items}>
                  <ComboboxLabel>{isZh ? group.zhLabel : group.value}</ComboboxLabel>
                  <ComboboxCollection>
                    {(item: string) => (
                      <ComboboxItem key={item} value={item}>
                        {item}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                  {index < GROUPED_TOOLS.length - 1 && <ComboboxSeparator />}
                </ComboboxGroup>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    );
  },
};

export const MultiSelectChips: Story = {
  render: () => <MultiSelectComboboxDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const interactiveSection = canvas.getByTestId("chips-interactive");
    const interactiveScope = within(interactiveSection);

    const viteRemoveBtn = requireElement(
      interactiveSection.querySelector('button[aria-label="Remove Vite"]'),
      "Remove Vite button",
    );

    const remixRemoveBtn = requireElement(
      interactiveSection.querySelector('button[aria-label="Remove Remix"]'),
      "Remove Remix button",
    );

    await expect(viteRemoveBtn).not.toBeNull();
    await expect(remixRemoveBtn).not.toBeNull();
    await expect(viteRemoveBtn).not.toBeVisible();
    await expect(remixRemoveBtn).not.toBeVisible();

    const viteChip = requireElement(
      viteRemoveBtn.closest("[data-slot=combobox-chip]"),
      "Vite chip",
    );

    await expect(viteChip).not.toBeNull();
    const widthBefore = viteChip.getBoundingClientRect().width;

    await userEvent.hover(viteChip);
    await waitFor(async () => {
      await expect(interactiveScope.getByRole("button", { name: "Remove Vite" })).toBeVisible();
    });
    await expect(viteChip.getBoundingClientRect().width).toBe(widthBefore);

    await userEvent.click(interactiveScope.getByRole("button", { name: "Remove Vite" }));
    await waitFor(async () => {
      await expect(interactiveSection.querySelector('button[aria-label="Remove Vite"]')).toBeNull();
    });

    // Wrapped second-line chip hover + click
    const remixChip = requireElement(
      remixRemoveBtn.closest("[data-slot=combobox-chip]"),
      "Remix chip",
    );

    await userEvent.hover(remixChip);
    await waitFor(async () => {
      await expect(interactiveScope.getByRole("button", { name: "Remove Remix" })).toBeVisible();
    });
    await userEvent.click(interactiveScope.getByRole("button", { name: "Remove Remix" }));
    await waitFor(async () => {
      await expect(
        interactiveSection.querySelector('button[aria-label="Remove Remix"]'),
      ).toBeNull();
    });

    // Keyboard focus-within reveals remove button
    const chipsInput = interactiveScope.getByRole("combobox", { name: "Tech stack" });
    await userEvent.click(chipsInput);
    await userEvent.keyboard("{ArrowLeft}");

    const astroRemoveBtn = requireElement(
      interactiveSection.querySelector('button[aria-label="Remove Astro"]'),
      "Remove Astro button",
    );

    await waitFor(async () => {
      await expect(interactiveScope.getByRole("button", { name: "Remove Astro" })).toBeVisible();
    });
    await userEvent.click(chipsInput);
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(astroRemoveBtn).not.toBeVisible();
      await expect(body.queryByRole("listbox")).not.toBeInTheDocument();
    });

    // Disabled chips must NOT reveal remove button on hover
    const disabledSection = canvas.getByTestId("chips-disabled");

    const disabledRemoveBtn = requireElement(
      disabledSection.querySelector('button[aria-label="Remove Vite"]'),
      "Disabled Remove Vite button",
    );

    await expect(disabledRemoveBtn).not.toBeNull();

    const disabledChip = requireElement(
      disabledRemoveBtn.closest("[data-slot=combobox-chip]"),
      "Disabled Vite chip",
    );

    await expect(disabledChip).toHaveAttribute("aria-disabled", "true");
    await expect(disabledChip).toHaveStyle({ pointerEvents: "none" });
    await fireEvent.pointerEnter(disabledChip);
    await expect(disabledRemoveBtn).not.toBeVisible();

    // Read-only chips must NOT reveal remove button on hover
    const readOnlySection = canvas.getByTestId("chips-readonly");

    const readOnlyRemoveBtn = requireElement(
      readOnlySection.querySelector('button[aria-label="Remove Vite"]'),
      "Read-only Remove Vite button",
    );

    await expect(readOnlyRemoveBtn).not.toBeNull();

    const readOnlyChip = requireElement(
      readOnlyRemoveBtn.closest("[data-slot=combobox-chip]"),
      "Read-only Vite chip",
    );

    await expect(readOnlyChip).toHaveAttribute("data-readonly", "true");
    await expect(readOnlyChip).not.toHaveAttribute("aria-readonly");
    await userEvent.hover(readOnlyChip);
    await expect(readOnlyRemoveBtn).not.toBeVisible();
  },
};

const clearableCallbacks = {
  onClear: fn(),
};

export const Clearable: Story = {
  render: function ClearableStory() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-xs space-y-4">
        <div className="space-y-2" data-testid="clearable-primary">
          <Label htmlFor="combobox-clearable">
            <StoryText en="Framework" zh="框架" />
          </Label>
          <Combobox items={FRAMEWORKS} defaultValue="Vite">
            <ComboboxInput
              id="combobox-clearable"
              clearable
              onClear={clearableCallbacks.onClear}
              placeholder={text("Select a framework...", "选择一个框架...")}
            />
            <ComboboxContent>
              <ComboboxEmpty>
                <StoryText en="No framework found." zh="未找到匹配的框架。" />
              </ComboboxEmpty>
              <ComboboxList aria-label={text("Clearable framework options", "可清除的框架选项")}>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div className="space-y-2" data-testid="clearable-alias">
          <Label htmlFor="combobox-show-clear-alias">
            <StoryText en="Legacy showClear alias" zh="兼容 showClear 别名" />
          </Label>
          <Combobox items={FRAMEWORKS} defaultValue="Astro">
            <ComboboxInput
              id="combobox-show-clear-alias"
              showClear
              placeholder={text("Select a framework...", "选择一个框架...")}
            />
            <ComboboxContent>
              <ComboboxEmpty>
                <StoryText en="No framework found." zh="未找到匹配的框架。" />
              </ComboboxEmpty>
              <ComboboxList aria-label={text("Alias framework options", "别名框架选项")}>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div className="space-y-2" data-testid="clearable-disabled">
          <Label htmlFor="combobox-clear-disabled">
            <StoryText en="Disabled" zh="已禁用" />
          </Label>
          <Combobox items={FRAMEWORKS} disabled defaultValue="Vite">
            <ComboboxInput
              id="combobox-clear-disabled"
              clearable
              placeholder={text("Select a framework...", "选择一个框架...")}
            />
            <ComboboxContent>
              <ComboboxEmpty>
                <StoryText en="No framework found." zh="未找到匹配的框架。" />
              </ComboboxEmpty>
              <ComboboxList aria-label={text("Disabled framework options", "禁用框架选项")}>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div className="space-y-2" data-testid="clearable-readonly">
          <Label htmlFor="combobox-clear-readonly">
            <StoryText en="Read-only" zh="只读" />
          </Label>
          <Combobox items={FRAMEWORKS} readOnly defaultValue="Vite">
            <ComboboxInput
              id="combobox-clear-readonly"
              clearable
              placeholder={text("Select a framework...", "选择一个框架...")}
            />
            <ComboboxContent>
              <ComboboxEmpty>
                <StoryText en="No framework found." zh="未找到匹配的框架。" />
              </ComboboxEmpty>
              <ComboboxList aria-label={text("Read-only framework options", "只读框架选项")}>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    clearableCallbacks.onClear.mockClear();
    const canvas = within(canvasElement);

    // 1. Primary clearable input (A2: trigger visible at rest, clear revealed in same rightmost slot on hover)
    const primaryContainer = canvas.getByTestId("clearable-primary");
    const primaryScope = within(primaryContainer);
    const primaryInput = primaryScope.getByRole("combobox", { name: "Framework" });
    await expect(primaryInput).toHaveValue("Vite");

    const triggerBtn = requireElement(
      primaryContainer.querySelector('button[aria-label="Toggle options"]'),
      "Toggle options button",
    );

    const clearBtn = primaryScope.getByRole("button", { name: "Clear selection" });
    await expect(triggerBtn).toBeVisible();
    await expect(clearBtn).not.toBeVisible();

    await userEvent.hover(primaryInput);
    await waitFor(async () => {
      await expect(clearBtn).toBeVisible();
      await expect(triggerBtn).not.toBeVisible();
    });

    await userEvent.click(clearBtn);
    await userEvent.unhover(primaryInput);
    await waitFor(async () => {
      await expect(primaryInput).toHaveValue("");
      await expect(clearableCallbacks.onClear).toHaveBeenCalledTimes(1);
      await expect(
        primaryScope.queryByRole("button", { name: "Clear selection" }),
      ).not.toBeInTheDocument();
      await expect(primaryScope.getByRole("button", { name: "Toggle options" })).toBeVisible();
    });

    // 2. Legacy showClear alias
    const aliasScope = within(canvas.getByTestId("clearable-alias"));
    const aliasInput = aliasScope.getByRole("combobox", { name: "Legacy showClear alias" });
    await expect(aliasInput).toHaveValue("Astro");
    await userEvent.hover(aliasInput);
    const aliasClearBtn = aliasScope.getByRole("button", { name: "Clear selection" });
    await waitFor(async () => {
      await expect(aliasClearBtn).toBeVisible();
    });
    await userEvent.click(aliasClearBtn);
    await waitFor(async () => {
      await expect(aliasInput).toHaveValue("");
    });

    // 3. Disabled Combobox keeps input disabled and hides Clear selection
    const disabledContainer = canvas.getByTestId("clearable-disabled");
    const disabledScope = within(disabledContainer);
    const disabledInput = disabledScope.getByRole("combobox", { name: "Disabled" });
    await expect(disabledInput).toBeDisabled();

    const disabledClearBtn = requireElement(
      disabledContainer.querySelector('button[aria-label="Clear selection"]'),
      "Disabled clear selection button",
    );

    await expect(disabledClearBtn).not.toBeNull();
    await expect(disabledClearBtn).not.toBeVisible();
    await expect(disabledScope.getByRole("button", { name: "Toggle options" })).toBeVisible();

    // 4. Read-only Combobox keeps input readonly and hides Clear selection
    const readOnlyContainer = canvas.getByTestId("clearable-readonly");
    const readOnlyScope = within(readOnlyContainer);
    const readOnlyInput = readOnlyScope.getByRole("combobox", { name: "Read-only" });
    await expect(readOnlyInput).toHaveAttribute("readonly");

    const readOnlyClearBtn = requireElement(
      readOnlyContainer.querySelector('button[aria-label="Clear selection"]'),
      "Read-only clear selection button",
    );

    await expect(readOnlyClearBtn).not.toBeNull();
    await expect(readOnlyClearBtn).not.toBeVisible();
    await expect(readOnlyScope.getByRole("button", { name: "Toggle options" })).toBeVisible();
  },
};

export const Interactive: Story = {
  render: function InteractiveStory() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-xs space-y-2">
        <Label htmlFor="combobox-interactive">
          <StoryText en="Target framework" zh="目标框架" />
        </Label>
        <Combobox items={FRAMEWORKS}>
          <ComboboxInput
            id="combobox-interactive"
            showTrigger={false}
            placeholder={text("Select framework...", "选择框架...")}
          />
          <ComboboxContent>
            <ComboboxEmpty>
              <StoryText en="No framework found." zh="未找到匹配的框架。" />
            </ComboboxEmpty>
            <ComboboxList aria-label={text("Target framework options", "目标框架选项")}>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const input = canvas.getByRole("combobox", { name: "Target framework" });
    await userEvent.click(input);
    await userEvent.type(input, "As");

    await waitFor(
      async () => {
        const option = body.getByRole("option", { name: "Astro" });
        await expect(option).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(body.getByRole("option", { name: "Astro" }));
    await waitFor(
      async () => {
        await expect(input).toHaveValue("Astro");
        await expect(body.queryByRole("listbox")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};

const EnvEnum = z.enum(["development", "staging", "production"]);

export const ShorthandAndAsync: Story = {
  render: function ShorthandComboboxStory() {
    const { text } = useStoryLocale();
    const [env, setEnv] = React.useState<z.infer<typeof EnvEnum> | null>("staging");
    const [tags, setTags] = React.useState<number[]>([1, 2, 3]);
    const [asyncOwner, setAsyncOwner] = React.useState<number | null>(null);

    const loadOwners = React.useCallback(async (query: string) => {
      await new Promise((resolve) => window.setTimeout(resolve, 180));

      const all = [
        { uid: 10, nickname: "Ada Lovelace" },
        { uid: 11, nickname: "Grace Hopper" },
        { uid: 12, nickname: "Alan Turing" },
      ];

      const keyword = query.trim().toLowerCase();

      return keyword ? all.filter((item) => item.nickname.toLowerCase().includes(keyword)) : all;
    }, []);

    return (
      <div className="grid w-full max-w-sm gap-5">
        <div className="space-y-1.5" data-testid="combobox-shorthand-single">
          <Label htmlFor="combobox-shorthand-env">
            <StoryText en="Environment (z.enum)" zh="部署环境（z.enum）" />
          </Label>
          <Combobox
            id="combobox-shorthand-env"
            options={EnvEnum}
            clearable
            value={env}
            onValueChange={setEnv}
            placeholder={text("Select environment...", "选择环境...")}
          />
        </div>

        <div className="space-y-1.5" data-testid="combobox-shorthand-multi">
          <Label htmlFor="combobox-shorthand-tags">
            <StoryText en="Tags (multiple + maxTagCount)" zh="标签（多选 + 数量折叠）" />
          </Label>
          <Combobox
            id="combobox-shorthand-tags"
            multiple
            options={[
              { label: "Design", value: 1 },
              { label: "Engineering", value: 2 },
              { label: "QA", value: 3 },
              { label: "Release", value: 4 },
            ]}
            maxTagCount={2}
            clearable
            value={tags}
            onValueChange={setTags}
            placeholder={text("Add tags...", "添加标签...")}
          />
        </div>

        <div className="space-y-1.5" data-testid="combobox-shorthand-async">
          <Label htmlFor="combobox-shorthand-owner">
            <StoryText en="Async Remote Owner" zh="异步远程搜索负责人" />
          </Label>
          <Combobox
            id="combobox-shorthand-owner"
            fieldNames={{ label: "nickname", value: "uid" }}
            filterOption={false}
            searchDebounceMs={20}
            loadOptions={loadOwners}
            clearable
            value={asyncOwner}
            onValueChange={setAsyncOwner}
            placeholder={text("Search owner...", "搜索负责人...")}
          />
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const multiEl = canvas.getByTestId("combobox-shorthand-multi");
    const overflowTag = multiEl.querySelector('[data-slot="combobox-tag-overflow"]');

    if (!(overflowTag instanceof HTMLElement)) {
      throw new Error("Expected combobox overflow tag");
    }

    await expect(overflowTag).toHaveTextContent("+1");
    await expect(overflowTag.querySelector("button")).toBeNull();

    const designRemove = multiEl.querySelector('button[aria-label="Remove Design"]');

    if (!(designRemove instanceof HTMLElement)) {
      throw new Error("Expected Remove Design button");
    }

    const designChip = designRemove.closest('[data-slot="combobox-chip"]');

    if (!(designChip instanceof HTMLElement)) {
      throw new Error("Expected Design chip");
    }

    await userEvent.hover(designChip);
    await waitFor(async () => {
      await expect(designRemove).toBeVisible();
    });
    await userEvent.click(designRemove);

    await waitFor(async () => {
      await expect(within(multiEl).getByText("QA")).toBeVisible();
      await expect(multiEl.querySelector('[data-slot="combobox-tag-overflow"]')).toBeNull();
    });

    const asyncInput = canvas.getByRole("combobox", { name: "Async Remote Owner" });
    await userEvent.click(asyncInput);
    await userEvent.type(asyncInput, "Grace");

    await waitFor(async () => {
      await expect(
        canvasElement.ownerDocument.body.querySelector('[data-slot="combobox-loading"]'),
      ).not.toBeNull();
    });

    const graceOption = await body.findByRole("option", { name: "Grace Hopper" });
    await userEvent.click(graceOption);

    await waitFor(async () => {
      await expect(asyncInput).toHaveValue("Grace Hopper");
      await expect(body.queryByRole("listbox")).not.toBeInTheDocument();
      await expect(
        canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
      ).toBeNull();
    });
  },
};
