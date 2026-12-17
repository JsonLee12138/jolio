import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StoryText, useStoryLocale } from "../story-i18n";

function useFruitItems() {
  const { text } = useStoryLocale();

  return [
    { value: "apple", label: text("Apple", "苹果") },
    { value: "blueberry", label: text("Blueberry", "蓝莓") },
    { value: "grapes", label: text("Grapes", "葡萄") },
    { value: "pineapple", label: text("Pineapple", "菠萝") },
  ];
}

const PACKAGE_ITEMS = {
  vite: "Vite+",
  vitest: "Vitest",
  oxlint: "Oxlint",
  playwright: "Playwright",
};

const meta = {
  title: "UI/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultSelect() {
    const { text } = useStoryLocale();
    const fruitItems = useFruitItems();

    return (
      <div className="space-y-1.5">
        <Label id="select-fruit-label">
          <StoryText en="Favorite fruit" zh="喜欢的水果" />
        </Label>
        <Select items={fruitItems} defaultValue="apple">
          <SelectTrigger className="w-52" aria-labelledby="select-fruit-label">
            <SelectValue placeholder={text("Select a fruit", "选择一种水果")} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>
                <StoryText en="Fruits" zh="水果" />
              </SelectLabel>
              {fruitItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    );
  },
};

export const GroupedAndSizes: Story = {
  render: function GroupedSelect() {
    const { text } = useStoryLocale();
    const fruitItems = useFruitItems();

    return (
      <div className="flex flex-wrap items-end gap-6">
        <div className="space-y-1.5">
          <Label id="select-tool-label">
            <StoryText en="Small trigger" zh="小尺寸触发器" />
          </Label>
          <Select items={PACKAGE_ITEMS} defaultValue="vite">
            <SelectTrigger size="sm" className="w-48" aria-labelledby="select-tool-label">
              <SelectValue placeholder={text("Choose tool", "选择工具")} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>
                  <StoryText en="Core" zh="核心工具" />
                </SelectLabel>
                <SelectItem value="vite">Vite+</SelectItem>
                <SelectItem value="oxlint">Oxlint</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>
                  <StoryText en="Verification" zh="测试验证" />
                </SelectLabel>
                <SelectItem value="vitest">Vitest</SelectItem>
                <SelectItem value="playwright">Playwright</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label id="select-disabled-label">
            <StoryText en="Disabled" zh="禁用状态" />
          </Label>
          <Select items={fruitItems} defaultValue="grapes" disabled>
            <SelectTrigger className="w-44" aria-labelledby="select-disabled-label">
              <SelectValue placeholder={text("Unavailable", "不可用")} />
            </SelectTrigger>
            <SelectContent>
              {fruitItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  },
};

export const Interactive: Story = {
  args: {
    onValueChange: fn(),
  },
  render: function InteractiveSelect(args) {
    const { text } = useStoryLocale();
    const fruitItems = useFruitItems();

    return (
      <div className="space-y-1.5">
        <Label id="select-interactive-label">
          <StoryText en="Produce choice" zh="水果选择" />
        </Label>
        <Select items={fruitItems} defaultValue="apple" onValueChange={args.onValueChange}>
          <SelectTrigger className="w-52" aria-labelledby="select-interactive-label">
            <SelectValue placeholder={text("Select a fruit", "选择一种水果")} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>
                <StoryText en="Fruits" zh="水果" />
              </SelectLabel>
              {fruitItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("combobox", { name: "Produce choice" });
    await expect(trigger).toHaveTextContent("Apple");

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        await expect(body.getByRole("option", { name: "Blueberry" })).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(body.getByRole("option", { name: "Blueberry" }));

    await waitFor(
      async () => {
        await expect(trigger).toHaveTextContent("Blueberry");
        await expect(args.onValueChange).toHaveBeenCalledTimes(1);
        await expect(body.queryByRole("listbox")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
        await expect(canvasElement.querySelector("[data-animate-ui-value-ghost]")).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};

const RoleEnum = z.enum(["admin", "editor", "viewer"]);

export const ShorthandMode: Story = {
  render: function ShorthandSelectStory() {
    const { text } = useStoryLocale();
    const [singleVal, setSingleVal] = React.useState<string | null>("editor");
    const [multiVals, setMultiVals] = React.useState<string[]>(["react", "vite", "tailwind"]);
    const [asyncUser, setAsyncUser] = React.useState<number | null>(null);

    const loadUsers = React.useCallback(async (query: string) => {
      await new Promise((resolve) => window.setTimeout(resolve, 180));

      const all = [
        { id: 101, name: "Alice Lin" },
        { id: 102, name: "Bob Chen" },
        { id: 103, name: "Claire Wu" },
      ];

      const keyword = query.trim().toLowerCase();

      return keyword ? all.filter((u) => u.name.toLowerCase().includes(keyword)) : all;
    }, []);

    return (
      <div className="grid w-full max-w-sm gap-5">
        <div className="space-y-1.5" data-testid="select-shorthand-single">
          <Label id="select-shorthand-role-label">
            <StoryText en="Role (z.enum + clearable)" zh="角色（z.enum + 可清空）" />
          </Label>
          <Select
            aria-labelledby="select-shorthand-role-label"
            options={RoleEnum}
            clearable
            clearLabel="Clear Role"
            value={singleVal}
            onValueChange={setSingleVal}
            placeholder={text("Select role", "选择角色")}
            renderOption={(opt) => <span className="capitalize">{opt.label}</span>}
          />
        </div>

        <div className="space-y-1.5" data-testid="select-shorthand-multi">
          <Label id="select-shorthand-stack-label">
            <StoryText en="Stack (multiple + maxTagCount)" zh="技术栈（多选 + 标签折叠）" />
          </Label>
          <Select
            multiple
            aria-labelledby="select-shorthand-stack-label"
            options={[
              { label: "React", value: "react" },
              { label: "Vite", value: "vite" },
              { label: "Tailwind", value: "tailwind" },
              { label: "Base UI", value: "base-ui" },
            ]}
            maxTagCount={2}
            clearable
            clearLabel="Clear Stack"
            value={multiVals}
            onValueChange={setMultiVals}
            placeholder={text("Pick technologies", "选择技术栈")}
          />
        </div>

        <div className="space-y-1.5" data-testid="select-shorthand-async">
          <Label id="select-shorthand-async-label">
            <StoryText en="Owner (searchable + loadOptions)" zh="负责人（可搜索 + 异步加载）" />
          </Label>
          <Select
            aria-labelledby="select-shorthand-async-label"
            searchable
            searchDebounceMs={20}
            filterOption={false}
            fieldNames={{ label: "name", value: "id" }}
            loadOptions={loadUsers}
            value={asyncUser}
            onValueChange={setAsyncUser}
            placeholder={text("Search owner...", "搜索负责人...")}
            renderPopup={(menu) => (
              <div>
                {menu}
                <div className="border-t px-2 py-1 text-xs text-muted-foreground">
                  <StoryText en="Live directory" zh="实时成员目录" />
                </div>
              </div>
            )}
          />
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const singleClear = canvas.getByRole("button", { name: "Clear Role" });
    const singleWrap = singleClear.closest('[data-slot="select-wrapper"]');

    if (!(singleWrap instanceof HTMLElement)) {
      throw new Error("Expected select-wrapper element");
    }

    await userEvent.hover(singleWrap);
    await waitFor(async () => {
      await expect(singleClear).toBeVisible();
    });
    await userEvent.click(singleClear);
    await expect(
      canvas.getByRole("combobox", { name: "Role (z.enum + clearable)" }),
    ).toHaveTextContent("Select role");

    const multiScope = within(canvas.getByTestId("select-shorthand-multi"));

    const overflowTag = canvas
      .getByTestId("select-shorthand-multi")
      .querySelector('[data-slot="select-tag-overflow"]');

    if (!(overflowTag instanceof HTMLElement)) {
      throw new Error("Expected select overflow tag");
    }

    await expect(overflowTag).toHaveTextContent("+1");
    await expect(overflowTag.querySelector("button")).toBeNull();

    const reactRemove = canvas
      .getByTestId("select-shorthand-multi")
      .querySelector('button[aria-label="Remove React"]');

    if (!(reactRemove instanceof HTMLElement)) {
      throw new Error("Expected Remove React button");
    }

    const reactTag = reactRemove.closest('[data-slot="select-tag"]');

    if (!(reactTag instanceof HTMLElement)) {
      throw new Error("Expected React tag");
    }

    await userEvent.hover(reactTag);
    await waitFor(async () => {
      await expect(reactRemove).toBeVisible();
    });
    await userEvent.click(reactRemove);

    await waitFor(async () => {
      await expect(multiScope.getByText("Tailwind")).toBeVisible();
      await expect(
        canvas
          .getByTestId("select-shorthand-multi")
          .querySelector('[data-slot="select-tag-overflow"]'),
      ).toBeNull();
    });

    const asyncTrigger = canvas.getByRole("combobox", {
      name: "Owner (searchable + loadOptions)",
    });

    await userEvent.click(asyncTrigger);

    const searchInput = await body.findByPlaceholderText("Search...");
    await userEvent.type(searchInput, "Claire");
    await waitFor(async () => {
      await expect(
        canvasElement.ownerDocument.body.querySelector('[data-slot="select-loading"]'),
      ).not.toBeNull();
    });
    const claireOption = await body.findByRole("option", { name: "Claire Wu" });
    await userEvent.click(claireOption);
    await waitFor(
      async () => {
        await expect(asyncTrigger).toHaveTextContent("Claire Wu");
        await expect(body.queryByRole("listbox")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
        await expect(canvasElement.querySelector("[data-animate-ui-value-ghost]")).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
