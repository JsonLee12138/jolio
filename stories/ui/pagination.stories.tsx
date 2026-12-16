import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#page-1" onClick={(e) => e.preventDefault()} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-1" onClick={(e) => e.preventDefault()}>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-2" isActive onClick={(e) => e.preventDefault()}>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-3" onClick={(e) => e.preventDefault()}>
            3
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#page-3" onClick={(e) => e.preventDefault()} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

function PaginationInteractiveDemo() {
  const { text } = useStoryLocale();
  const [page, setPage] = React.useState(1);
  const totalPages = 4;

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={`#page-${Math.max(1, page - 1)}`}
              aria-disabled={page === 1 || undefined}
              onClick={(e) => {
                e.preventDefault();
                setPage((current) => Math.max(1, current - 1));
              }}
            />
          </PaginationItem>
          {[1, 2, 3, 4].map((num) => (
            <PaginationItem key={num}>
              <PaginationLink
                href={`#page-${num}`}
                isActive={page === num}
                onClick={(e) => {
                  e.preventDefault();
                  setPage(num);
                }}
              >
                {num}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href={`#page-${Math.min(totalPages, page + 1)}`}
              aria-disabled={page === totalPages || undefined}
              onClick={(e) => {
                e.preventDefault();
                setPage((current) => Math.min(totalPages, current + 1));
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {text(`Page ${page} of ${totalPages}`, `第 ${page} 页，共 ${totalPages} 页`)}
      </p>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <PaginationInteractiveDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const page1 = canvas.getByRole("button", { name: "1" });
    const page3 = canvas.getByRole("button", { name: "3" });
    const next = canvas.getByRole("button", { name: "Go to next page" });
    const prev = canvas.getByRole("button", { name: "Go to previous page" });

    await expect(page1).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Page 1 of 4")).toBeVisible();

    await userEvent.click(page3);
    await expect(page3).toHaveAttribute("aria-current", "page");
    await expect(page1).not.toHaveAttribute("aria-current");
    await expect(canvas.getByText("Page 3 of 4")).toBeVisible();

    await userEvent.click(next);
    await expect(canvas.getByRole("button", { name: "4" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Page 4 of 4")).toBeVisible();

    await userEvent.click(prev);
    await expect(page3).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Page 3 of 4")).toBeVisible();
  },
};
