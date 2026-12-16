import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { StoryText } from "../story-i18n";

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
        <AccordionTrigger>
          <StoryText
            en="What is Mode A registry distribution?"
            zh="什么是 Mode A 注册表分发模式？"
          />
        </AccordionTrigger>
        <AccordionContent>
          <StoryText
            en="Components are distributed as unbundled TypeScript source files through static JSON endpoints so consumers own the code directly."
            zh="组件通过静态 JSON 端点以未打包的 TypeScript 源文件形式分发，使用方可直接拥有完整源码。"
          />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>
          <StoryText
            en="How does Animate UI integrate with Base UI?"
            zh="Animate UI 如何与 Base UI 集成？"
          />
        </AccordionTrigger>
        <AccordionContent>
          <StoryText
            en="Jolio pairs headless @base-ui/react primitives with @animate-ui/react and motion for accessible, interruptible enter and exit animations."
            zh="Jolio 将无头 @base-ui/react 原语与 @animate-ui/react 和 motion 结合，提供无障碍且可中断的入场与退场动效。"
          />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>
          <StoryText
            en="Is reduced motion supported automatically?"
            zh="是否自动支持减弱动效偏好？"
          />
        </AccordionTrigger>
        <AccordionContent>
          <StoryText
            en="Yes. ReducedMotionConfig honors the user prefers-reduced-motion setting across all animated primitives."
            zh="是的。ReducedMotionConfig 会在所有动效原语中遵循用户的 prefers-reduced-motion 系统设置。"
          />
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
        <AccordionTrigger>
          <StoryText en="Registry architecture" zh="注册表架构" />
        </AccordionTrigger>
        <AccordionContent>
          <StoryText
            en="Every component resolves internal @jolio/* dependencies and external npm packages from registry.json."
            zh="每个组件都会从 registry.json 解析内部 @jolio/* 依赖以及外部 npm 包。"
          />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="accessibility">
        <AccordionTrigger>
          <StoryText en="Accessibility guarantees" zh="无障碍保障" />
        </AccordionTrigger>
        <AccordionContent>
          <StoryText
            en="Keyboard activation with Enter and Space updates aria-expanded and reveals panel content smoothly."
            zh="使用 Enter 和 Space 键激活会更新 aria-expanded 并平滑展开面板内容。"
          />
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
