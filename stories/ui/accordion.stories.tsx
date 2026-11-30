import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const meta = {
  title: "UI/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Accordion defaultValue={["item-1"]} className="max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>What is Mode A registry distribution?</AccordionTrigger>
        <AccordionContent>
          Components are distributed as unbundled TypeScript source files through static JSON
          endpoints so consumers own the code directly.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>How does Animate UI integrate with Base UI?</AccordionTrigger>
        <AccordionContent>
          Jolio pairs headless @base-ui/react primitives with @animate-ui/react and motion for
          accessible, interruptible enter and exit animations.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Is reduced motion supported automatically?</AccordionTrigger>
        <AccordionContent>
          Yes. ReducedMotionConfig honors the user prefers-reduced-motion setting across all
          animated primitives.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const firstPanel = canvas
      .getByText(
        "Components are distributed as unbundled TypeScript source files through static JSON endpoints so consumers own the code directly.",
      )
      .closest('[data-slot="accordion-content"]');
    await expect(firstPanel).not.toBeNull();
    await waitFor(
      async () => {
        await expect(firstPanel).toBeVisible();
        await expect(getComputedStyle(firstPanel!).opacity).toBe("1");
      },
      { timeout: 3000 },
    );
  },
};

export const Interactive: Story = {
  render: () => (
    <Accordion defaultValue={[]} className="max-w-md">
      <AccordionItem value="architecture">
        <AccordionTrigger>Registry architecture</AccordionTrigger>
        <AccordionContent>
          Every component resolves internal @jolio/* dependencies and external npm packages from
          registry.json.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="accessibility">
        <AccordionTrigger>Accessibility guarantees</AccordionTrigger>
        <AccordionContent>
          Keyboard activation with Enter and Space updates aria-expanded and reveals panel content
          smoothly.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const firstTrigger = canvas.getByRole("button", { name: "Registry architecture" });
    const secondTrigger = canvas.getByRole("button", { name: "Accessibility guarantees" });

    const firstPanelText =
      "Every component resolves internal @jolio/* dependencies and external npm packages from registry.json.";
    const secondPanelText =
      "Keyboard activation with Enter and Space updates aria-expanded and reveals panel content smoothly.";

    await expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText(firstPanelText)).not.toBeInTheDocument();

    // Expand first item via pointer click.
    await userEvent.click(firstTrigger);
    await expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(
      async () => {
        await expect(canvas.getByText(firstPanelText)).toBeVisible();
      },
      { timeout: 3000 },
    );

    // Collapse first item via Enter key.
    firstTrigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(
      async () => {
        await expect(canvas.queryByText(firstPanelText)).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // Expand second item via Space key.
    secondTrigger.focus();
    await userEvent.keyboard(" ");
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(
      async () => {
        await expect(canvas.getByText(secondPanelText)).toBeVisible();
      },
      { timeout: 3000 },
    );

    // Collapse second item via Space key.
    await userEvent.keyboard(" ");
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(
      async () => {
        await expect(canvas.queryByText(secondPanelText)).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
