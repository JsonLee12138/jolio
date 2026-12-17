import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Checkbox id="terms-default" />
      <Label htmlFor="terms-default">
        <StoryText en="Accept terms and conditions" zh="同意服务条款与隐私协议" />
      </Label>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Checkbox id="cb-unchecked" />
        <Label htmlFor="cb-unchecked">
          <StoryText en="Unchecked option" zh="未选中项" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-checked" defaultChecked />
        <Label htmlFor="cb-checked">
          <StoryText en="Checked by default" zh="默认选中" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-indeterminate" indeterminate />
        <Label htmlFor="cb-indeterminate">
          <StoryText en="Indeterminate selection" zh="半选状态" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-invalid" aria-invalid="true" />
        <Label htmlFor="cb-invalid">
          <StoryText en="Invalid selection" zh="校验失败" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-disabled" disabled />
        <Label htmlFor="cb-disabled">
          <StoryText en="Disabled option" zh="禁用选项" />
        </Label>
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  args: {
    onCheckedChange: fn(),
  },
  render: (args) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Checkbox id="cb-interactive" {...args} />
        <Label htmlFor="cb-interactive">
          <StoryText en="Email release notes" zh="通过邮件接收更新说明" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-locked" disabled />
        <Label htmlFor="cb-locked">
          <StoryText en="Locked policy" zh="锁定策略" />
        </Label>
      </div>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole("checkbox", { name: "Email release notes" });
    const locked = canvas.getByRole("checkbox", { name: "Locked policy" });

    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await userEvent.click(checkbox);
    await expect(checkbox).toHaveAttribute("aria-checked", "true");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);

    checkbox.focus();
    await userEvent.keyboard(" ");
    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);

    await expect(locked).toHaveAttribute("aria-disabled", "true");
  },
};

export const ShorthandLabel: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Checkbox label={<StoryText en="Remember this device" zh="记住此设备" />} />
      <Checkbox indeterminate label={<StoryText en="Partially selected" zh="部分选中" />} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const labelEl = canvas.getByText("Remember this device");
    const cb = canvas.getByRole("checkbox", { name: "Remember this device" });

    await expect(cb).toHaveAttribute("aria-checked", "false");
    await userEvent.click(labelEl);
    await expect(cb).toHaveAttribute("aria-checked", "true");

    const partial = canvas.getByRole("checkbox", { name: "Partially selected" });
    await expect(partial).toHaveAttribute("data-indeterminate");
  },
};
