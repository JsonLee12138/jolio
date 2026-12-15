import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { RowActionBar, type RowActionItem } from "@/components/cms/row-action-bar";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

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
  },
} satisfies Meta<typeof RowActionBar<DemoRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

function createDemoItems(onLog: (msg: string) => void): RowActionItem<DemoRow>[] {
  return [
    {
      key: "edit",
      label: "Edit",
      weight: 10,
      onClick: (ctx) => onLog(`Edited ${ctx?.id ?? "row"}`),
    },
    {
      key: "inspect",
      label: "Inspect",
      weight: 5,
      onClick: (ctx) => onLog(`Inspected ${ctx?.id ?? "row"}`),
    },
    {
      key: "duplicate",
      label: "Duplicate",
      onClick: (ctx) => onLog(`Duplicated ${ctx?.id ?? "row"}`),
    },
    {
      key: "archive",
      label: "Archive",
      onClick: (ctx) => onLog(`Archived ${ctx?.id ?? "row"}`),
    },
    {
      key: "delete",
      label: "Delete",
      danger: true,
      onClick: (ctx) => onLog(`Deleted ${ctx?.id ?? "row"}`),
    },
  ];
}

function CountFoldingDemo() {
  const [log, setLog] = React.useState<string>("Click any action to test");
  const items = React.useMemo(() => createDemoItems(setLog), []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div className="text-sm font-medium text-foreground">{SAMPLE_ROW.name}</div>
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
        Action log: <span className="font-medium text-foreground">{log}</span>
      </div>
    </div>
  );
}

export const Default: Story = {
  args: {
    items: [],
  },
  render: () => <CountFoldingDemo />,
};

function WidthResponsiveDemo() {
  const [containerWidth, setContainerWidth] = React.useState<number>(220);
  const [log, setLog] = React.useState<string>("Adjust width slider to watch actions fold");
  const items = React.useMemo(() => createDemoItems(setLog), []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <Label id="row-action-width-label" className="text-xs font-medium text-foreground tabular-nums">
          Cell Width: {containerWidth}px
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
              if (typeof val === "number") {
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
        Action log: <span className="font-medium text-foreground">{log}</span>
      </div>
    </div>
  );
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
