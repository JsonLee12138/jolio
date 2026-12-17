import * as React from "react";
import { CopyIcon, PencilIcon, RefreshCwIcon, Trash2Icon } from "@animateicons/react/lucide";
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
    await expect(moreBtn.className).toContain("bg-transparent");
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

function ButtonFeaturesDemoInner({ isZh }: { isZh: boolean }) {
  const [syncing, setSyncing] = React.useState(false);

  const [log, setLog] = React.useState<string>(
    isZh
      ? "悬停或点击按钮查看图标动画与状态"
      : "Hover or click actions to inspect animations & states",
  );

  const t = (en: string, zh: string) => (isZh ? zh : en);

  const items: RowActionItem<DemoRow>[] = [
    {
      key: "edit",
      label: t("Edit", "编辑"),
      icon: (iconProps) => <PencilIcon {...iconProps} size={14} className="size-3.5" />,
      iconAnimation: { initial: false, hover: true, click: true },
      buttonProps: {
        variant: "secondary",
        radius: "full",
        "data-testid": "action-edit-animated",
        title: t("Edit item", "编辑条目"),
      },
      onClick: (ctx) => setLog(`${t("Edited", "已编辑")} ${ctx?.id ?? "row"}`),
    },
    {
      key: "sync",
      label: t("Sync", "同步"),
      loading: syncing,
      icon: (iconProps) => <RefreshCwIcon {...iconProps} size={14} className="size-3.5" />,
      buttonProps: {
        variant: "outline",
        loadingText: t("Syncing...", "同步中..."),
        loadingPlacement: "end",
        "data-testid": "action-sync",
      },
      onClick: () => {
        setSyncing(true);
        setLog(t("Sync started", "已触发同步"));
      },
    },
    {
      key: "duplicate",
      label: t("Copy ID", "复制 ID"),
      icon: (iconProps) => <CopyIcon {...iconProps} size={14} className="size-3.5" />,
      buttonProps: {
        variant: "ghost",
        size: "icon-xs",
        radius: "full",
        "data-testid": "action-copy-icon-only",
      },
      onClick: (ctx) => setLog(`${t("Copied", "已复制")} ${ctx?.id ?? "row"}`),
    },
    {
      key: "delete",
      label: t("Delete", "删除"),
      danger: true,
      icon: (iconProps) => <Trash2Icon {...iconProps} size={14} className="size-3.5" />,
      onClick: (ctx) => setLog(`${t("Deleted", "已删除")} ${ctx?.id ?? "row"}`),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div className="text-sm font-medium text-foreground">
          <StoryText en="Release Pipeline" zh="发布流水线" />
        </div>
        <div className="w-80">
          <RowActionBar<DemoRow>
            context={SAMPLE_ROW}
            items={items}
            overflowStrategy="count"
            showCount={3}
            align="right"
            moreButtonProps={{
              variant: "outline",
              radius: "full",
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <span>
          <StoryText en="Action log:" zh="操作日志：" />{" "}
          <span className="font-medium text-foreground">{log}</span>
        </span>
        {syncing && (
          <button
            type="button"
            className="text-xs font-medium text-primary underline"
            onClick={() => setSyncing(false)}
          >
            <StoryText en="Reset sync" zh="重置同步" />
          </button>
        )}
      </div>
    </div>
  );
}

function ButtonFeaturesDemo() {
  const { locale, isZh } = useStoryLocale();

  return <ButtonFeaturesDemoInner key={locale} isZh={isZh} />;
}

export const ButtonFeaturesAndAnimatedIcons: Story = {
  args: {
    items: [],
  },
  render: () => <ButtonFeaturesDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const editBtn = canvas.getByTestId("action-edit-animated");
    await expect(editBtn).toHaveAttribute("data-radius", "full");
    await expect(editBtn).toHaveAttribute("title", "Edit item");
    await expect(editBtn.querySelector('[data-slot="animated-icon"]')).not.toBeNull();

    await userEvent.hover(editBtn);
    await userEvent.click(editBtn);
    await expect(canvas.getByText("Edited row-101")).toBeVisible();

    const copyBtn = canvas.getByTestId("action-copy-icon-only");
    await expect(copyBtn).toHaveAttribute("aria-label", "Copy ID");
    await expect(copyBtn).toHaveTextContent("");

    const syncBtn = canvas.getByTestId("action-sync");
    await userEvent.click(syncBtn);
    await expect(syncBtn).toHaveAttribute("aria-busy", "true");
    await expect(syncBtn).toBeDisabled();
    await expect(syncBtn).toHaveTextContent("Syncing...");

    const moreBtn = canvas.getByRole("button", { name: "More actions" });
    await expect(moreBtn).toHaveAttribute("data-radius", "full");
    await userEvent.click(moreBtn);

    let menu: HTMLElement;
    await waitFor(
      async () => {
        menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
      },
      { timeout: 3000 },
    );

    const deleteItem = within(menu!).getByRole("menuitem", { name: "Delete" });
    await expect(deleteItem.querySelector('[data-slot="animated-icon"]')).not.toBeNull();
    await userEvent.click(deleteItem);

    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );

    await expect(canvas.getByText("Deleted row-101")).toBeVisible();
  },
};
