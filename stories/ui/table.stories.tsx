import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoreHorizontalIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StoryText, useStoryLocale } from "../story-i18n";

interface InvoiceRow {
  id: string;
  isPaid: boolean;
  status: string;
  method: string;
  amount: string;
}

function useInvoices(): ReadonlyArray<InvoiceRow> {
  const { text } = useStoryLocale();

  return [
    {
      id: "INV-001",
      isPaid: true,
      status: text("Paid", "已支付"),
      method: text("Credit Card", "信用卡"),
      amount: "$250.00",
    },
    {
      id: "INV-002",
      isPaid: false,
      status: text("Pending", "待支付"),
      method: text("Bank Transfer", "银行转账"),
      amount: "$150.00",
    },
    {
      id: "INV-003",
      isPaid: true,
      status: text("Paid", "已支付"),
      method: "PayPal",
      amount: "$350.00",
    },
    {
      id: "INV-004",
      isPaid: false,
      status: text("Overdue", "已逾期"),
      method: text("Credit Card", "信用卡"),
      amount: "$450.00",
    },
  ];
}

const meta = {
  title: "UI/Table",
  component: Table,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Table>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultTable() {
    const invoices = useInvoices();

    return (
      <Table>
        <TableCaption>
          <StoryText en="A summary of recent workspace invoices." zh="近期工作区账单汇总。" />
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-28">
              <StoryText en="Invoice" zh="账单编号" />
            </TableHead>
            <TableHead>
              <StoryText en="Status" zh="状态" />
            </TableHead>
            <TableHead>
              <StoryText en="Method" zh="支付方式" />
            </TableHead>
            <TableHead className="text-right">
              <StoryText en="Amount" zh="金额" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">{invoice.id}</TableCell>
              <TableCell>{invoice.status}</TableCell>
              <TableCell>{invoice.method}</TableCell>
              <TableCell className="text-right">{invoice.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>
              <StoryText en="Total" zh="合计" />
            </TableCell>
            <TableCell className="text-right">$1,200.00</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    );
  },
};

export const WithRowActions: Story = {
  render: function TableWithRowActions() {
    const { text } = useStoryLocale();
    const invoices = useInvoices();

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <StoryText en="Invoice" zh="账单编号" />
            </TableHead>
            <TableHead>
              <StoryText en="Status" zh="状态" />
            </TableHead>
            <TableHead>
              <StoryText en="Amount" zh="金额" />
            </TableHead>
            <TableHead className="text-right">
              <span className="sr-only">
                <StoryText en="Actions" zh="操作" />
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.slice(0, 3).map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">{invoice.id}</TableCell>
              <TableCell>
                <Badge variant={invoice.isPaid ? "secondary" : "outline"}>{invoice.status}</Badge>
              </TableCell>
              <TableCell>{invoice.amount}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={text(`Actions for ${invoice.id}`, `${invoice.id} 的操作`)}
                >
                  <MoreHorizontalIcon />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};
