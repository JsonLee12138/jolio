import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { RowActionBar, type RowActionItem } from "@/components/cms/row-action-bar";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { isNumber } from "@/lib/utils";
import { StoryText, useStoryLocale } from "../story-i18n";

interface DemoRow {
  id: string;
  name: string;
  status: "active" | "inactive";
}

const SAMPLE_ROW: DemoRow = {
  id: "row-101",
  name: "Release Pipeline",
  status: "active",
};

const meta = {
  title: "CMS/RowActionBar",
  component: RowActionBar<DemoRow>,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          "Adaptive row action bar that prioritizes actions by `weight`, `pinnedKeys`, and `overflowKeys`, folding overflow items into a dropdown menu by measured container width or fixed count. Powered by [useRowActionBar](?path=/docs/hooks-userowactionbar--docs) and commonly embedded inside [CMS/ProTable](?path=/docs/cms-protable--docs).",
      },
    },
  },
} satisfies Meta<typeof RowActionBar<DemoRow>>;

export default meta;

type Story = StoryObj<typeof meta>;

function createDemoItems(onLog: (msg: string) => void, isZh: boolean): RowActionItem<DemoRow>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      key: "edit",
      label: t("Edit", "编辑"),
      weight: 10,
      onClick: (ctx) => onLog(isZh ? `已编辑 ${ctx?.id ?? "row"}` : `Edited ${ctx?.id ?? "row"}`),
    },
    {
      key: "inspect",
      label: t("Inspect", "查看"),
      weight: 5,
      onClick: (ctx) =>
        onLog(isZh ? `已查看 ${ctx?.id ?? "row"}` : `Inspected ${ctx?.id ?? "row"}`),
    },
    {
      key: "duplicate",
      label: t("Duplicate", "复制"),
      onClick: (ctx) =>
        onLog(isZh ? `已复制 ${ctx?.id ?? "row"}` : `Duplicated ${ctx?.id ?? "row"}`),
    },
    {
      key: "archive",
      label: t("Archive", "归档"),
      onClick: (ctx) => onLog(isZh ? `已归档 ${ctx?.id ?? "row"}` : `Archived ${ctx?.id ?? "row"}`),
    },
    {
      key: "delete",
      label: t("Delete", "删除"),
      danger: true,
      onClick: (ctx) => onLog(isZh ? `已删除 ${ctx?.id ?? "row"}` : `Deleted ${ctx?.id ?? "row"}`),
    },
  ];
}

function CountFoldingDemoInner({ isZh }: { isZh: boolean }) {
  const [log, setLog] = React.useState<string>(
    isZh ? "点击任意操作进行测试" : "Click any action to test",
  );

  const items = React.useMemo(() => createDemoItems(setLog, isZh), [isZh]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div className="text-sm font-medium text-foreground">
          <StoryText en="Release Pipeline" zh="发布流水线" />
        </div>
        <div className="w-64">
          <RowActionBar<DemoRow>
            context={SAMPLE_ROW}
            items={items}
            overflowStrategy="count"
            showCount={2}
            pinnedKeys={["edit"]}
            overflowKeys={["delete"]}
            align="right"
          />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <StoryText en="Action log:" zh="操作日志：" />{" "}
        <span className="font-medium text-foreground">{log}</span>
      </div>
    </div>
  );
}

function CountFoldingDemo() {
  const { locale, isZh } = useStoryLocale();

  return <CountFoldingDemoInner key={locale} isZh={isZh} />;
}

export const Default: Story = {
  args: {
    items: [],
  },
  render: () => <CountFoldingDemo />,
};

function WidthResponsiveDemoInner({ isZh }: { isZh: boolean }) {
  const [containerWidth, setContainerWidth] = React.useState<number>(220);

  const [log, setLog] = React.useState<string>(
    isZh ? "拖动宽度滑块观察操作项折叠" : "Adjust width slider to watch actions fold",
  );

  const items = React.useMemo(() => createDemoItems(setLog, isZh), [isZh]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <Label
          id="row-action-width-label"
          className="text-xs font-medium text-foreground tabular-nums"
        >
          <StoryText en="Cell Width:" zh="单元格宽度：" /> {containerWidth}px
        </Label>
        <div className="w-56">
          <Slider
            value={[containerWidth]}
            min={120}
            max={420}
            step={10}
            aria-labelledby="row-action-width-label"
            onValueChange={(next) => {
              const val = Array.isArray(next) ? next[0] : next;

              if (isNumber(val)) {
                setContainerWidth(val);
              }
            }}
          />
        </div>
      </div>

      <div
        style={{ width: `${containerWidth}px` }}
        className="rounded-xl border border-dashed border-border bg-card p-3 transition-[width]"
      >
        <RowActionBar<DemoRow>
          context={SAMPLE_ROW}
          items={items}
          overflowStrategy="width"
          minContainerWidth={100}
          minVisible={1}
          pinnedKeys={["edit"]}
        />
      </div>

      <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <StoryText en="Action log:" zh="操作日志：" />{" "}
        <span className="font-medium text-foreground">{log}</span>
      </div>
    </div>
  );
}

function WidthResponsiveDemo() {
  const { locale, isZh } = useStoryLocale();

  return <WidthResponsiveDemoInner key={locale} isZh={isZh} />;
}

export const WidthResponsive: Story = {
  args: {
    items: [],
  },
  render: () => <WidthResponsiveDemo />,
};

export const Interactive: Story = {
  args: {
    items: [],
  },
  render: () => <CountFoldingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const editBtn = canvas.getByRole("button", { name: "Edit" });
    await userEvent.click(editBtn);
    await expect(canvas.getByText("Edited row-101")).toBeVisible();

    const moreBtn = canvas.getByRole("button", { name: "More actions" });
    await userEvent.click(moreBtn);

    let menu: HTMLElement;
    await waitFor(
      async () => {
        menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(within(menu!).getByRole("menuitem", { name: "Delete" }));
    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await expect(canvas.getByText("Deleted row-101")).toBeVisible();
  },
};
