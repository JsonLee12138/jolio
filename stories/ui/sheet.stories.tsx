import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { StoryText } from "../story-i18n";

interface SheetSideOption {
  side: "top" | "right" | "bottom" | "left";
  zhLabel: string;
}

const SHEET_SIDES: ReadonlyArray<SheetSideOption> = [
  { side: "top", zhLabel: "顶部" },
  { side: "right", zhLabel: "右侧" },
  { side: "bottom", zhLabel: "底部" },
  { side: "left", zhLabel: "左侧" },
];

const meta = {
  title: "UI/Sheet",
  component: Sheet,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        <StoryText en="Open sheet" zh="打开抽屉" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            <StoryText en="Edit profile" zh="编辑资料" />
          </SheetTitle>
          <SheetDescription>
            <StoryText
              en="Update your workspace metadata and notification channels."
              zh="更新您的工作区元数据与通知渠道。"
            />
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 text-sm text-muted-foreground">
          <StoryText
            en="Changes apply immediately across connected Storybook sessions."
            zh="更改将立即应用于所有已连接的 Storybook 会话。"
          />
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>
            <StoryText en="Close" zh="关闭" />
          </SheetClose>
          <Button type="button">
            <StoryText en="Save changes" zh="保存更改" />
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

export const Sides: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {SHEET_SIDES.map(({ side, zhLabel }) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="outline" className="capitalize" />}>
            <StoryText en={side} zh={zhLabel} />
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle className="capitalize">
                <StoryText en={`${side} sheet`} zh={`${zhLabel}抽屉`} />
              </SheetTitle>
              <SheetDescription>
                <StoryText
                  en={`Anchored to the ${side} edge of the viewport.`}
                  zh={`锚定于视口${zhLabel}边缘。`}
                />
              </SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button />}>
        <StoryText en="Open filters" zh="打开筛选" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            <StoryText en="Filter components" zh="筛选组件" />
          </SheetTitle>
          <SheetDescription>
            <StoryText
              en="Narrow down the catalog by accessibility status and category."
              zh="按无障碍状态与分类缩小组件目录范围。"
            />
          </SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>
            <StoryText en="Done" zh="完成" />
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Open filters" });
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(
          within(dialog).getByRole("heading", { name: "Filter components" }),
        ).toBeVisible();
        await expect(
          within(dialog).getByText("Narrow down the catalog by accessibility status and category."),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    const closeButton = body.getByRole("button", { name: "Close" });
    await userEvent.click(closeButton);

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
