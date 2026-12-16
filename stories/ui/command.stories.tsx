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
import { StoryText, useStoryLocale } from "../story-i18n";

function CommandDialogDemo() {
  const [open, setOpen] = useState(false);
  const { text } = useStoryLocale();

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <StoryText en="Open command palette" zh="打开命令面板" />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command label={text("Search palette commands", "搜索命令面板指令")}>
          <CommandInput placeholder={text("Type a command...", "输入命令...")} />
          <CommandList aria-label={text("Palette command results", "命令面板搜索结果")}>
            <CommandEmpty>
              <StoryText en="No commands found." zh="未找到匹配命令。" />
            </CommandEmpty>
            <CommandGroup heading={text("Workspace", "工作区")}>
              <CommandItem>
                <Calendar />
                <span>
                  <StoryText en="Calendar" zh="日历" />
                </span>
              </CommandItem>
              <CommandItem>
                <CreditCard />
                <span>
                  <StoryText en="Billing" zh="账单" />
                </span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <Settings />
                <span>
                  <StoryText en="Settings" zh="设置" />
                </span>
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
  render: function DefaultStory() {
    const { text } = useStoryLocale();

    return (
      <Command
        label={text("Search commands", "搜索命令")}
        className="max-w-md rounded-lg border shadow-md"
      >
        <CommandInput placeholder={text("Type a command or search...", "输入命令或搜索...")} />
        <CommandList aria-label={text("Command suggestions", "命令建议")}>
          <CommandEmpty>
            <StoryText en="No results found." zh="未找到结果。" />
          </CommandEmpty>
          <CommandGroup heading={text("Suggestions", "推荐")}>
            <CommandItem>
              <Calendar />
              <span>
                <StoryText en="Calendar" zh="日历" />
              </span>
            </CommandItem>
            <CommandItem>
              <Smile />
              <span>
                <StoryText en="Search Emoji" zh="搜索表情" />
              </span>
            </CommandItem>
            <CommandItem disabled>
              <Calculator />
              <span>
                <StoryText en="Calculator" zh="计算器" />
              </span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
        <CommandSeparator />
        <CommandList aria-label={text("Command settings", "命令设置")}>
          <CommandGroup heading={text("Settings", "设置")}>
            <CommandItem>
              <User />
              <span>
                <StoryText en="Profile" zh="个人资料" />
              </span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <CreditCard />
              <span>
                <StoryText en="Billing" zh="账单" />
              </span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <Settings />
              <span>
                <StoryText en="Settings" zh="设置" />
              </span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    );
  },
};

export const Interactive: Story = {
  render: function InteractiveStory() {
    const { text } = useStoryLocale();

    return (
      <Command
        label={text("Filter commands", "筛选命令")}
        className="max-w-md rounded-lg border shadow-md"
      >
        <CommandInput placeholder={text("Filter commands...", "筛选命令...")} />
        <CommandList aria-label={text("Filtered command options", "筛选后的命令选项")}>
          <CommandEmpty>
            <StoryText en="No results found." zh="未找到结果。" />
          </CommandEmpty>
          <CommandGroup heading={text("Navigation", "导航")}>
            <CommandItem>
              <Calendar />
              <span>
                <StoryText en="Calendar" zh="日历" />
              </span>
            </CommandItem>
            <CommandItem>
              <CreditCard />
              <span>
                <StoryText en="Billing" zh="账单" />
              </span>
            </CommandItem>
            <CommandItem>
              <Settings />
              <span>
                <StoryText en="Settings" zh="设置" />
              </span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    );
  },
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
