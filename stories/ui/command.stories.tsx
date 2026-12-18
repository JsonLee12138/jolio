import { useState } from "react";
import {
  CalculatorIcon,
  CalendarIcon,
  CreditCardIcon,
  SettingsIcon,
  SparklesIcon,
  TerminalIcon,
  UserIcon,
} from "@animateicons/react/lucide";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar, CreditCard, Search, Settings, Smile } from "lucide-react";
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
              <CommandItem icon={(iconProps) => <CalendarIcon {...iconProps} size={16} />}>
                <span>
                  <StoryText en="Calendar" zh="日历" />
                </span>
              </CommandItem>
              <CommandItem icon={(iconProps) => <CreditCardIcon {...iconProps} size={16} />}>
                <span>
                  <StoryText en="Billing" zh="账单" />
                </span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem icon={(iconProps) => <SettingsIcon {...iconProps} size={16} />}>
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
  subcomponents: {
    CommandDialog,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandSeparator,
    CommandShortcut,
  },
  tags: ["autodocs"],
  args: {
    loop: false,
    shouldFilter: true,
    disablePointerSelection: false,
    vimBindings: true,
  },
  argTypes: {
    label: {
      control: "text",
      description: "Accessible label announced for the command menu.",
    },
    shouldFilter: {
      control: "boolean",
      description: "Automatically filters and sorts items based on the search query.",
    },
    loop: {
      control: "boolean",
      description: "Loops arrow-key navigation from end to start and vice versa.",
    },
    disablePointerSelection: {
      control: "boolean",
      description: "Prevents pointer movement from updating the selected item.",
    },
    vimBindings: {
      control: "boolean",
      description: "Enables Ctrl+N/J/P/K vim navigation shortcuts.",
    },
    value: {
      control: "text",
      description: "Controlled selected command item value.",
    },
    defaultValue: {
      control: "text",
      description: "Uncontrolled initial selected command item value.",
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          "Composable command menu powered by `cmdk`. Both `CommandInput` and `CommandItem` accept `icon` (static `ReactNode` or `(iconProps) => ReactNode` for `@animateicons/react`) and `iconAnimation` (`{ initial: true, hover: true }` by default, or `false` to disable).",
      },
    },
  },
} satisfies Meta<typeof Command>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const { text } = useStoryLocale();

    return (
      <Command
        {...args}
        label={args.label ?? text("Search commands", "搜索命令")}
        className="max-w-md rounded-lg border shadow-md"
      >
        <CommandInput placeholder={text("Type a command or search...", "输入命令或搜索...")} />
        <CommandList aria-label={text("Command suggestions", "命令建议")}>
          <CommandEmpty>
            <StoryText en="No results found." zh="未找到结果。" />
          </CommandEmpty>
          <CommandGroup heading={text("Suggestions", "推荐")}>
            <CommandItem icon={(iconProps) => <CalendarIcon {...iconProps} size={16} />}>
              <span>
                <StoryText en="Calendar" zh="日历" />
              </span>
            </CommandItem>
            <CommandItem icon={<Smile />}>
              <span>
                <StoryText en="Search Emoji" zh="搜索表情" />
              </span>
            </CommandItem>
            <CommandItem disabled icon={(iconProps) => <CalculatorIcon {...iconProps} size={16} />}>
              <span>
                <StoryText en="Calculator" zh="计算器" />
              </span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
        <CommandSeparator />
        <CommandList aria-label={text("Command settings", "命令设置")}>
          <CommandGroup heading={text("Settings", "设置")}>
            <CommandItem icon={(iconProps) => <UserIcon {...iconProps} size={16} />}>
              <span>
                <StoryText en="Profile" zh="个人资料" />
              </span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem icon={(iconProps) => <CreditCardIcon {...iconProps} size={16} />}>
              <span>
                <StoryText en="Billing" zh="账单" />
              </span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem icon={(iconProps) => <SettingsIcon {...iconProps} size={16} />}>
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

export const AnimatedAndCustomIcons: Story = {
  render: function AnimatedAndCustomIconsStory() {
    const { text } = useStoryLocale();

    return (
      <div className="grid max-w-2xl gap-4 md:grid-cols-2">
        <Command
          label={text("Custom animated icons", "自定义动态图标")}
          className="rounded-lg border shadow-md"
          data-testid="command-animated-icons"
        >
          <CommandInput
            icon={(iconProps) => <SparklesIcon {...iconProps} size={16} className="opacity-70" />}
            placeholder={text("Ask AI or run command...", "询问 AI 或运行命令...")}
          />
          <CommandList aria-label={text("Animated command options", "动态图标命令选项")}>
            <CommandEmpty>
              <StoryText en="No results found." zh="未找到结果。" />
            </CommandEmpty>
            <CommandGroup heading={text("Actions", "操作")}>
              <CommandItem
                data-testid="item-animated-enabled"
                icon={(iconProps) => <TerminalIcon {...iconProps} size={16} />}
              >
                <span>
                  <StoryText en="Run Script" zh="运行脚本" />
                </span>
                <CommandShortcut>⌘R</CommandShortcut>
              </CommandItem>
              <CommandItem
                data-testid="item-animated-no-initial"
                icon={(iconProps) => <SettingsIcon {...iconProps} size={16} />}
                iconAnimation={{ initial: false, hover: true }}
              >
                <span>
                  <StoryText en="Hover Only" zh="仅悬停动画" />
                </span>
              </CommandItem>
              <CommandItem
                data-testid="item-animated-disabled-anim"
                icon={(iconProps) => <CreditCardIcon {...iconProps} size={16} />}
                iconAnimation={false}
              >
                <span>
                  <StoryText en="Animation Disabled" zh="禁用图标动画" />
                </span>
              </CommandItem>
              <CommandItem
                disabled
                data-testid="item-animated-disabled"
                icon={(iconProps) => <CalculatorIcon {...iconProps} size={16} />}
              >
                <span>
                  <StoryText en="Disabled Item" zh="禁用选项" />
                </span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>

        <Command
          label={text("Static and hidden icons", "静态与隐藏图标")}
          className="rounded-lg border shadow-md"
          data-testid="command-static-icons"
        >
          <CommandInput
            icon={<Search className="opacity-50" />}
            placeholder={text("Static icon search...", "静态图标搜索...")}
          />
          <CommandList aria-label={text("Static command options", "静态图标命令选项")}>
            <CommandEmpty>
              <StoryText en="No results found." zh="未找到结果。" />
            </CommandEmpty>
            <CommandGroup heading={text("Compatibility", "兼容模式")}>
              <CommandItem icon={<Calendar />}>
                <span>
                  <StoryText en="Static Icon Prop" zh="静态 icon 属性" />
                </span>
              </CommandItem>
              <CommandItem>
                <CreditCard />
                <span>
                  <StoryText en="Legacy Children Icon" zh="传统 children 图标" />
                </span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <CommandSeparator />
          <CommandInput
            icon={null}
            aria-label={text("Input without icon", "无图标搜索框")}
            placeholder={text("Without leading icon...", "无前置图标...")}
            data-testid="input-hidden-icon"
          />
        </Command>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const animatedCard = canvas.getByTestId("command-animated-icons");
    const staticCard = canvas.getByTestId("command-static-icons");

    const inputWrapper = animatedCard.querySelector("[data-slot=input-group]");
    const inputAnimatedIcon = inputWrapper?.querySelector("[data-slot=animated-icon]");
    await expect(inputAnimatedIcon).toBeInTheDocument();
    await expect(inputAnimatedIcon).toHaveAttribute("data-animated-hover", "true");

    const enabledIcon = canvas
      .getByTestId("item-animated-enabled")
      .querySelector("[data-slot=animated-icon]");

    await expect(enabledIcon).toHaveAttribute("data-animated-hover", "true");

    const hoverOnlyIcon = canvas
      .getByTestId("item-animated-no-initial")
      .querySelector("[data-slot=animated-icon]");

    await expect(hoverOnlyIcon).toHaveAttribute("data-animated-hover", "true");

    const disabledAnimIcon = canvas
      .getByTestId("item-animated-disabled-anim")
      .querySelector("[data-slot=animated-icon]");

    await expect(disabledAnimIcon).toHaveAttribute("data-animated-hover", "false");

    const disabledItemIcon = canvas
      .getByTestId("item-animated-disabled")
      .querySelector("[data-slot=animated-icon]");

    await expect(disabledItemIcon).toHaveAttribute("data-animated-hover", "false");

    const hiddenIconInput = canvas.getByTestId("input-hidden-icon");
    const hiddenInputGroup = hiddenIconInput.closest("[data-slot=input-group]");
    await expect(hiddenInputGroup?.querySelector("[data-slot=input-group-addon]")).toBeNull();

    const searchInput = within(animatedCard).getByRole("combobox");
    await userEvent.type(searchInput, "Hover");

    await waitFor(
      async () => {
        await expect(within(animatedCard).getByText("Hover Only")).toBeVisible();
        await expect(within(animatedCard).queryByText("Run Script")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await userEvent.clear(searchInput);
    await expect(within(staticCard).getByText("Legacy Children Icon")).toBeVisible();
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
