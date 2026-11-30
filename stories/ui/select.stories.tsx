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

const FRUIT_ITEMS = [
  { value: "apple", label: "Apple" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes" },
  { value: "pineapple", label: "Pineapple" },
];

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
  render: () => (
    <div className="space-y-1.5">
      <Label id="select-fruit-label">Favorite fruit</Label>
      <Select items={FRUIT_ITEMS} defaultValue="apple">
        <SelectTrigger className="w-52" aria-labelledby="select-fruit-label">
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fruits</SelectLabel>
            {FRUIT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
};

export const GroupedAndSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-6">
      <div className="space-y-1.5">
        <Label id="select-tool-label">Small trigger</Label>
        <Select items={PACKAGE_ITEMS} defaultValue="vite">
          <SelectTrigger size="sm" className="w-48" aria-labelledby="select-tool-label">
            <SelectValue placeholder="Choose tool" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Core</SelectLabel>
              <SelectItem value="vite">Vite+</SelectItem>
              <SelectItem value="oxlint">Oxlint</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Verification</SelectLabel>
              <SelectItem value="vitest">Vitest</SelectItem>
              <SelectItem value="playwright">Playwright</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label id="select-disabled-label">Disabled</Label>
        <Select items={FRUIT_ITEMS} defaultValue="grapes" disabled>
          <SelectTrigger className="w-44" aria-labelledby="select-disabled-label">
            <SelectValue placeholder="Unavailable" />
          </SelectTrigger>
          <SelectContent>
            {FRUIT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  args: {
    onValueChange: fn(),
  },
  render: (args) => (
    <div className="space-y-1.5">
      <Label id="select-interactive-label">Produce choice</Label>
      <Select items={FRUIT_ITEMS} defaultValue="apple" onValueChange={args.onValueChange}>
        <SelectTrigger className="w-52" aria-labelledby="select-interactive-label">
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fruits</SelectLabel>
            {FRUIT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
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
