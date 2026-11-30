import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertCircle, Terminal } from "lucide-react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: {
    variant: "default",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "destructive"],
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Alert className="max-w-lg" {...args}>
      <Terminal />
      <AlertTitle>Registry build ready</AlertTitle>
      <AlertDescription>
        All 63 UI primitives compiled cleanly into static JSON artifacts.
      </AlertDescription>
    </Alert>
  ),
};

export const Destructive: Story = {
  render: () => (
    <Alert variant="destructive" className="max-w-lg">
      <AlertCircle />
      <AlertTitle>Token expired</AlertTitle>
      <AlertDescription>
        Your session credentials could not be verified. Sign in again to publish changes.
      </AlertDescription>
    </Alert>
  ),
};

export const WithAction: Story = {
  render: () => (
    <Alert className="max-w-lg">
      <Terminal />
      <AlertTitle>New release available</AlertTitle>
      <AlertDescription>
        Version 2.4.0 adds updated Base UI dialog positioning and motion presets.
      </AlertDescription>
      <AlertAction>
        <Button variant="outline" size="xs">
          Review
        </Button>
      </AlertAction>
    </Alert>
  ),
};
