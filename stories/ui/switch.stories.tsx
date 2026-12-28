import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RefreshCwIcon } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Switch id="switch-airplane" />
      <Label htmlFor="switch-airplane">
        <StoryText en="Airplane mode" zh="飞行模式" />
      </Label>
    </div>
  ),
};

export const SizesAndStates: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Switch id="switch-sm" size="sm" defaultChecked />
        <Label htmlFor="switch-sm">
          <StoryText en="Compact switch (checked)" zh="紧凑开关（已开启）" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-default" size="default" defaultChecked />
        <Label htmlFor="switch-default">
          <StoryText en="Default switch (checked)" zh="默认开关（已开启）" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-disabled" disabled />
        <Label htmlFor="switch-disabled">
          <StoryText en="Disabled switch" zh="禁用开关" />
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
        <Switch id="switch-interactive" {...args} />
        <Label htmlFor="switch-interactive">
          <StoryText en="Auto-sync registry" zh="自动同步 Registry" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-locked" disabled />
        <Label htmlFor="switch-locked">
          <StoryText en="Managed by policy" zh="由策略托管" />
        </Label>
      </div>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Auto-sync registry" });
    const locked = canvas.getByRole("switch", { name: "Managed by policy" });

    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);

    toggle.focus();
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);

    await expect(locked).toHaveAttribute("aria-disabled", "true");
  },
};

function AsyncSwitchDemo() {
  const [checked, setChecked] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleCheckedChange = (next: boolean) => {
    setLoading(true);
    window.setTimeout(() => {
      setChecked(next);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="flex items-center gap-2">
      <Switch
        id="switch-async"
        checked={checked}
        loading={loading}
        onCheckedChange={handleCheckedChange}
      />
      <Label htmlFor="switch-async">
        <StoryText en="Async cloud sync" zh="异步云端同步" />
      </Label>
    </div>
  );
}

export const Loading: Story = {
  args: {
    onCheckedChange: fn(),
  },
  render: (args) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Switch id="switch-loading-unchecked" loading {...args} />
        <Label htmlFor="switch-loading-unchecked">
          <StoryText en="Loading (unchecked)" zh="加载中（未开启）" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-loading-checked" loading defaultChecked />
        <Label htmlFor="switch-loading-checked">
          <StoryText en="Loading (checked)" zh="加载中（已开启）" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-loading-sm" size="sm" loading defaultChecked />
        <Label htmlFor="switch-loading-sm">
          <StoryText en="Compact loading" zh="紧凑加载中" />
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="switch-loading-custom"
          loading
          loadingIcon={
            <RefreshCwIcon
              aria-hidden="true"
              className="size-2.5 animate-spin text-muted-foreground"
            />
          }
        />
        <Label htmlFor="switch-loading-custom">
          <StoryText en="Custom loading icon" zh="自定义加载图标" />
        </Label>
      </div>
      <AsyncSwitchDemo />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const loadingUnchecked = canvas.getByRole("switch", { name: "Loading (unchecked)" });
    const loadingChecked = canvas.getByRole("switch", { name: "Loading (checked)" });

    await expect(loadingUnchecked).toHaveAttribute("aria-busy", "true");
    await expect(loadingUnchecked).toHaveAttribute("aria-disabled", "true");
    await expect(loadingUnchecked).toHaveAttribute("data-loading", "true");
    await expect(loadingUnchecked).toHaveAttribute("aria-checked", "false");

    const uncheckedThumb = loadingUnchecked.querySelector('[data-slot="switch-thumb"]');
    await expect(uncheckedThumb?.querySelector('[data-slot="spinner"]')).not.toBeNull();

    const checkedThumb = loadingChecked.querySelector('[data-slot="switch-thumb"]');
    await expect(checkedThumb?.querySelector('[data-slot="spinner"]')).not.toBeNull();

    await userEvent.click(loadingUnchecked);
    loadingUnchecked.focus();
    await userEvent.keyboard(" ");
    await expect(loadingUnchecked).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};
