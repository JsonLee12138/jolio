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

function InteractiveOTPDemo() {
  const [value, setValue] = useState("");

  return (
    <div className="space-y-2">
      <Label htmlFor="otp-interactive">One-time verification code</Label>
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
      <p className="text-xs text-muted-foreground">Entered: {value || "none"}</p>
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
      <Label htmlFor="otp-default">Verification code</Label>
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
      <Label htmlFor="otp-disabled">Locked PIN</Label>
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
