import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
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
