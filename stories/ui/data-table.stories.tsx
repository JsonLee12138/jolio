import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ColumnDef } from "@tanstack/react-table";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "@/components/ui/badge";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { StoryText, useStoryLocale } from "../story-i18n";

type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

const samplePayments: Payment[] = [
  { id: "m5gr84i9", amount: 316, status: "success", email: "ken99@example.com" },
  { id: "3u1reuv4", amount: 242, status: "success", email: "abe45@example.com" },
  { id: "derv1ws0", amount: 837, status: "processing", email: "monserrat44@example.com" },
  { id: "5kma53ae", amount: 874, status: "success", email: "silas22@example.com" },
  { id: "bhqecj4p", amount: 721, status: "failed", email: "carmella@example.com" },
  { id: "9x2lq8mz", amount: 495, status: "pending", email: "zoe.lin@example.com" },
  { id: "7p4rt1vc", amount: 610, status: "success", email: "devon@example.com" },
  { id: "2n8yw6kj", amount: 185, status: "processing", email: "nina.patel@example.com" },
];

const STATUS_ZH_MAP: Record<Payment["status"], string> = {
  pending: "待处理",
  processing: "处理中",
  success: "成功",
  failed: "失败",
};

function createPaymentColumns(isZh: boolean): ColumnDef<Payment>[] {
  return [
    {
      accessorKey: "status",
      header: isZh ? "状态" : "Status",
      cell: ({ row }) => {
        const status = row.getValue<Payment["status"]>("status");

        const variant =
          status === "failed" ? "destructive" : status === "success" ? "secondary" : "outline";

        return (
          <Badge variant={variant} className="capitalize">
            {isZh ? STATUS_ZH_MAP[status] : status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "email",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={isZh ? "邮箱" : "Email"} />
      ),
      cell: ({ row }) => <div className="lowercase">{row.getValue<string>("email")}</div>,
    },
    {
      accessorKey: "amount",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={isZh ? "金额" : "Amount"}
          className="justify-end"
        />
      ),
      cell: ({ row }) => {
        const amount = Number.parseFloat(row.getValue("amount"));

        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount);

        return <div className="text-right font-medium">{formatted}</div>;
      },
    },
  ];
}

const paymentColumns: ColumnDef<Payment>[] = createPaymentColumns(false);
const zhPaymentColumns: ColumnDef<Payment>[] = createPaymentColumns(true);

const meta = {
  title: "UI/DataTable",
  component: DataTable<Payment, unknown>,
  tags: ["autodocs"],
  args: {
    columns: paymentColumns,
    data: samplePayments,
    searchKey: "email",
    searchPlaceholder: "Filter emails...",
    enableRowSelection: true,
    initialPageSize: 5,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof DataTable<Payment, unknown>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <DataTable
        {...args}
        columns={isZh ? zhPaymentColumns : args.columns}
        searchPlaceholder={
          isZh && args.searchPlaceholder === "Filter emails..."
            ? "筛选邮箱..."
            : args.searchPlaceholder
        }
        emptyMessage={isZh ? <StoryText en="No results." zh="暂无结果。" /> : args.emptyMessage}
      />
    );
  },
};

export const Interactive: Story = {
  render: function InteractiveStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <DataTable
        {...args}
        columns={isZh ? zhPaymentColumns : args.columns}
        searchPlaceholder={
          isZh && args.searchPlaceholder === "Filter emails..."
            ? "筛选邮箱..."
            : args.searchPlaceholder
        }
        emptyMessage={isZh ? <StoryText en="No results." zh="暂无结果。" /> : args.emptyMessage}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await expect(canvas.getByText("0 of 8 row(s) selected.")).toBeVisible();
    await expect(canvas.getByText("Page 1 of 2")).toBeVisible();

    const searchInput = canvas.getByRole("textbox", { name: "Filter emails..." });
    await userEvent.type(searchInput, "carmella");

    await expect(canvas.getByText("0 of 1 row(s) selected.")).toBeVisible();
    await expect(canvas.getByText("carmella@example.com")).toBeVisible();
    await expect(canvas.queryByText("ken99@example.com")).not.toBeInTheDocument();

    await userEvent.clear(searchInput);
    await expect(canvas.getByText("0 of 8 row(s) selected.")).toBeVisible();

    const emailHeaderButton = canvas.getByRole("button", { name: "Email" });
    await userEvent.click(emailHeaderButton);

    let menu: HTMLElement;
    await waitFor(
      async () => {
        menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
      },
      { timeout: 3000 },
    );

    const descItem = within(menu!).getByRole("menuitem", { name: /Desc/i });
    await userEvent.click(descItem);

    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );

    const dataRows = canvas.getAllByRole("row").slice(1);
    await expect(dataRows[0]).toHaveTextContent("zoe.lin@example.com");

    const rowCheckboxes = canvas.getAllByRole("checkbox", { name: "Select row" });
    await userEvent.click(rowCheckboxes[0]!);
    await expect(canvas.getByText("1 of 8 row(s) selected.")).toBeVisible();

    const nextPageButton = canvas.getByRole("button", { name: "Go to next page" });
    await userEvent.click(nextPageButton);
    await expect(canvas.getByText("Page 2 of 2")).toBeVisible();
  },
};
