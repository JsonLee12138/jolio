import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

function CommandDialogDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command label="Search palette commands">
          <CommandInput placeholder="Type a command..." />
          <CommandList aria-label="Palette command results">
            <CommandEmpty>No commands found.</CommandEmpty>
            <CommandGroup heading="Workspace">
              <CommandItem>
                <Calendar />
                <span>Calendar</span>
              </CommandItem>
              <CommandItem>
                <CreditCard />
                <span>Billing</span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <Settings />
                <span>Settings</span>
                <CommandShortcut>⌘S</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

const meta = {
  title: "UI/Command",
  component: Command,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Command label="Search commands" className="max-w-md rounded-lg border shadow-md">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList aria-label="Command suggestions">
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <Calendar />
            <span>Calendar</span>
          </CommandItem>
          <CommandItem>
            <Smile />
            <span>Search Emoji</span>
          </CommandItem>
          <CommandItem disabled>
            <Calculator />
            <span>Calculator</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandSeparator />
      <CommandList aria-label="Command settings">
        <CommandGroup heading="Settings">
          <CommandItem>
            <User />
            <span>Profile</span>
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <CreditCard />
            <span>Billing</span>
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <Settings />
            <span>Settings</span>
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Command label="Filter commands" className="max-w-md rounded-lg border shadow-md">
      <CommandInput placeholder="Filter commands..." />
      <CommandList aria-label="Filtered command options">
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem>
            <Calendar />
            <span>Calendar</span>
          </CommandItem>
          <CommandItem>
            <CreditCard />
            <span>Billing</span>
          </CommandItem>
          <CommandItem>
            <Settings />
            <span>Settings</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Filter commands" });

    await expect(canvas.getByText("Calendar")).toBeVisible();
    await expect(canvas.getByText("Settings")).toBeVisible();

    await userEvent.type(input, "Settings");

    await waitFor(
      async () => {
        await expect(canvas.getByText("Settings")).toBeVisible();
        await expect(canvas.queryByText("Calendar")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await userEvent.clear(input);
    await userEvent.type(input, "zzzz");

    await waitFor(
      async () => {
        await expect(canvas.getByText("No results found.")).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.clear(input);

    await waitFor(
      async () => {
        await expect(canvas.getByText("Calendar")).toBeVisible();
      },
      { timeout: 3000 },
    );
  },
};

export const DialogPalette: Story = {
  render: () => <CommandDialogDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Open command palette" });
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(
          within(dialog).getByRole("combobox", { name: "Search palette commands" }),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    const input = body.getByRole("combobox", { name: "Search palette commands" });
    await userEvent.type(input, "Billing");

    await waitFor(
      async () => {
        await expect(body.getByText("Billing")).toBeVisible();
        await expect(body.queryByText("Calendar")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await userEvent.keyboard("{Escape}");

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
