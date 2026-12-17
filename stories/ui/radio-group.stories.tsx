import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/RadioGroup",
  component: RadioGroup,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultRadioGroup() {
    const { text } = useStoryLocale();

    return (
      <RadioGroup
        defaultValue="comfortable"
        aria-label={text("Spacing density", "间距密度")}
        className="max-w-xs"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem value="compact" id="rg-compact" />
          <Label htmlFor="rg-compact">
            <StoryText en="Compact" zh="紧凑" />
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="comfortable" id="rg-comfortable" />
          <Label htmlFor="rg-comfortable">
            <StoryText en="Comfortable" zh="舒适" />
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="spacious" id="rg-spacious" />
          <Label htmlFor="rg-spacious">
            <StoryText en="Spacious" zh="宽松" />
          </Label>
        </div>
      </RadioGroup>
    );
  },
};

export const Disabled: Story = {
  render: function DisabledRadioGroup() {
    const { text } = useStoryLocale();

    return (
      <RadioGroup
        defaultValue="standard"
        aria-label={text("Billing tier", "计费方案")}
        className="max-w-xs"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem value="standard" id="rg-tier-standard" />
          <Label htmlFor="rg-tier-standard">
            <StoryText en="Standard" zh="标准版" />
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="enterprise" id="rg-tier-enterprise" disabled />
          <Label htmlFor="rg-tier-enterprise">
            <StoryText en="Enterprise (disabled)" zh="企业版（已禁用）" />
          </Label>
        </div>
      </RadioGroup>
    );
  },
};

export const Interactive: Story = {
  args: {
    onValueChange: fn(),
  },
  render: function InteractiveRadioGroup(args) {
    const { text } = useStoryLocale();

    return (
      <RadioGroup
        defaultValue="comfortable"
        aria-label={text("Notification cadence", "通知频率")}
        className="max-w-xs"
        {...args}
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem value="instant" id="rg-int-instant" />
          <Label htmlFor="rg-int-instant">
            <StoryText en="Instant" zh="即时通知" />
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="comfortable" id="rg-int-comfortable" />
          <Label htmlFor="rg-int-comfortable">
            <StoryText en="Daily digest" zh="每日摘要" />
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="weekly" id="rg-int-weekly" />
          <Label htmlFor="rg-int-weekly">
            <StoryText en="Weekly summary" zh="每周汇总" />
          </Label>
        </div>
      </RadioGroup>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const instant = canvas.getByRole("radio", { name: "Instant" });
    const daily = canvas.getByRole("radio", { name: "Daily digest" });

    await expect(daily).toHaveAttribute("aria-checked", "true");
    await expect(instant).toHaveAttribute("aria-checked", "false");

    await userEvent.click(instant);
    await expect(instant).toHaveAttribute("aria-checked", "true");
    await expect(daily).toHaveAttribute("aria-checked", "false");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);

    daily.focus();
    await userEvent.keyboard(" ");
    await expect(daily).toHaveAttribute("aria-checked", "true");
    await expect(args.onValueChange).toHaveBeenCalledTimes(2);
  },
};

const CadenceEnum = z.enum(["daily", "weekly", "monthly"]);

export const ShorthandAndButtonMode: Story = {
  render: function ShorthandRadioGroupStory() {
    const { text } = useStoryLocale();
    const [cadence, setCadence] = React.useState<z.infer<typeof CadenceEnum>>("daily");
    const [asyncRegion, setAsyncRegion] = React.useState<string>("us");

    const loadRegions = React.useCallback(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 30));

      return [
        { code: "us", title: "US East" },
        { code: "eu", title: "EU Central" },
        { code: "ap", title: "Asia Pacific" },
      ];
    }, []);

    return (
      <div className="space-y-6 max-w-md">
        <div className="space-y-2" data-testid="radio-button-mode">
          <div className="text-sm font-medium">
            <StoryText en="Button mode (z.enum)" zh="按钮风格（z.enum）" />
          </div>
          <RadioGroup
            aria-label={text("Billing cadence", "计费周期")}
            optionType="button"
            size="sm"
            options={CadenceEnum}
            value={cadence}
            onValueChange={setCadence}
          />
          <div className="text-xs text-muted-foreground" data-testid="cadence-value">
            {cadence}
          </div>
        </div>

        <div className="space-y-2" data-testid="radio-async">
          <div className="text-sm font-medium">
            <StoryText en="Async loadOptions + fieldNames" zh="异步选项 + fieldNames" />
          </div>
          <RadioGroup
            aria-label={text("Cloud region", "云区域")}
            orientation="horizontal"
            fieldNames={{ label: "title", value: "code" }}
            loadOptions={loadRegions}
            value={asyncRegion}
            onValueChange={setAsyncRegion}
          />
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttonSection = within(canvas.getByTestId("radio-button-mode"));

    const weeklyBtn = buttonSection.getByRole("radio", { name: "weekly" });
    await userEvent.click(weeklyBtn);
    await expect(buttonSection.getByTestId("cadence-value")).toHaveTextContent("weekly");
    await expect(
      weeklyBtn.querySelector('[data-slot="radio-group-button-indicator"]'),
    ).not.toBeNull();

    const asyncSection = within(canvas.getByTestId("radio-async"));
    await waitFor(async () => {
      await expect(asyncSection.getByRole("radio", { name: "Asia Pacific" })).toBeVisible();
    });

    const euRadio = asyncSection.getByRole("radio", { name: "EU Central" });
    await userEvent.click(euRadio);
    await expect(euRadio).toHaveAttribute("aria-checked", "true");
  },
};
