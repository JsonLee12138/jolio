import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Toaster, createToastManager } from "@/components/ui/toast";

function IsolatedToastDemo({ variant = "default" }: { variant?: "default" | "variants" }) {
  const [manager] = useState(() => createToastManager());

  return (
    <Toaster toastManager={manager}>
      {variant === "default" ? (
        <Button
          variant="outline"
          onClick={() =>
            manager.add({
              title: "Deployment queued",
              description: "Registry artifacts are building cleanly.",
              type: "success",
              timeout: 0,
            })
          }
        >
          Show toast
        </Button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: "Saved",
                description: "Workspace settings updated.",
                type: "success",
              })
            }
          >
            Success
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: "Update available",
                description: "A newer Base UI release is ready.",
                type: "info",
              })
            }
          >
            Info
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: "Rate limit near",
                description: "85% of monthly requests consumed.",
                type: "warning",
              })
            }
          >
            Warning
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: "Publish failed",
                description: "Check registry credentials and retry.",
                type: "error",
              })
            }
          >
            Error
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: "Draft archived",
                description: "You can restore it within 30 days.",
                actionProps: {
                  children: "Undo",
                },
              })
            }
          >
            With action
          </Button>
        </div>
      )}
    </Toaster>
  );
}

const meta = {
  title: "UI/Toast",
  component: Toaster,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <IsolatedToastDemo />,
};

export const Variants: Story = {
  render: () => <IsolatedToastDemo variant="variants" />,
};

export const Interactive: Story = {
  render: () => <IsolatedToastDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Show toast" });
    await expect(body.queryByText("Deployment queued")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        await expect(body.getByText("Deployment queued")).toBeVisible();
        await expect(body.getByText("Registry artifacts are building cleanly.")).toBeVisible();
      },
      { timeout: 3000 },
    );

    const toastDialog = body.getByRole("dialog", { name: "Deployment queued" });
    await userEvent.hover(toastDialog);

    const closeButton = await body.findByRole("button", { name: "Close toast" });
    await userEvent.click(closeButton);

    await waitFor(
      async () => {
        await expect(body.queryByText("Deployment queued")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
