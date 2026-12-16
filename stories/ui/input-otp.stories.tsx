import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { StoryText } from "../story-i18n";

function InteractiveOTPDemo() {
  const [value, setValue] = useState("");

  return (
    <div className="space-y-2">
      <Label htmlFor="otp-interactive">
        <StoryText en="One-time verification code" zh="一次性验证码" />
      </Label>
      <InputOTP id="otp-interactive" maxLength={6} value={value} onChange={setValue}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p className="text-xs text-muted-foreground">
        <StoryText en="Entered: " zh="已输入：" />
        {value || <StoryText en="none" zh="无" />}
      </p>
    </div>
  );
}

const meta = {
  title: "UI/InputOTP",
  component: InputOTP,
  tags: ["autodocs"],
  args: {
    maxLength: 6,
    children: null,
    "aria-label": "Verification code",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof InputOTP>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="space-y-2">
      <Label htmlFor="otp-default">
        <StoryText en="Verification code" zh="验证码" />
      </Label>
      <InputOTP id="otp-default" maxLength={6}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </div>
  ),
};

export const FourDigitsDisabled: Story = {
  render: () => (
    <div className="space-y-2">
      <Label htmlFor="otp-disabled">
        <StoryText en="Locked PIN" zh="锁定 PIN 码" />
      </Label>
      <InputOTP id="otp-disabled" maxLength={4} defaultValue="4821" disabled>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    </div>
  ),
};

export const Interactive: Story = {
  render: () => <InteractiveOTPDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("One-time verification code");

    await userEvent.click(input);
    await userEvent.type(input, "654321");

    await expect(input).toHaveValue("654321");
    await expect(canvas.getByText("Entered: 654321")).toBeVisible();
  },
};
