import type { Meta, StoryObj } from "@storybook/react-vite";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Resizable",
  component: ResizablePanelGroup,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ResizablePanelGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: function HorizontalResizable() {
    const { text } = useStoryLocale();

    return (
      <ResizablePanelGroup
        orientation="horizontal"
        className="h-[220px] w-full max-w-md rounded-lg border"
      >
        <ResizablePanel defaultSize={35} minSize={20}>
          <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
            <StoryText en="Sidebar" zh="侧边栏" />
          </div>
        </ResizablePanel>
        <ResizableHandle
          withHandle
          aria-label={text("Resize sidebar and content panels", "调整侧边栏与内容面板大小")}
        />
        <ResizablePanel defaultSize={65}>
          <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
            <StoryText en="Content" zh="内容区" />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    );
  },
};

export const Vertical: Story = {
  render: function VerticalResizable() {
    const { text } = useStoryLocale();

    return (
      <ResizablePanelGroup
        orientation="vertical"
        className="h-[220px] w-full max-w-md rounded-lg border"
      >
        <ResizablePanel defaultSize={40} minSize={25} className="overflow-hidden!">
          <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
            <StoryText en="Header Pane" zh="顶部面板" />
          </div>
        </ResizablePanel>
        <ResizableHandle
          withHandle
          aria-label={text("Resize header and footer panes", "调整顶部与底部面板大小")}
        />
        <ResizablePanel defaultSize={60} className="overflow-hidden!">
          <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
            <StoryText en="Console Pane" zh="控制台面板" />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    );
  },
};

export const Nested: Story = {
  render: function NestedResizable() {
    const { text } = useStoryLocale();

    return (
      <ResizablePanelGroup
        orientation="horizontal"
        className="h-[220px] w-full max-w-md rounded-lg border"
      >
        <ResizablePanel defaultSize={40}>
          <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
            <StoryText en="Explorer" zh="资源管理器" />
          </div>
        </ResizablePanel>
        <ResizableHandle
          aria-label={text("Resize explorer and workspace", "调整资源管理器与工作区大小")}
        />
        <ResizablePanel defaultSize={60}>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={55}>
              <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
                <StoryText en="Editor" zh="编辑器" />
              </div>
            </ResizablePanel>
            <ResizableHandle
              aria-label={text("Resize editor and terminal", "调整编辑器与终端大小")}
            />
            <ResizablePanel defaultSize={45}>
              <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
                <StoryText en="Terminal" zh="终端" />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    );
  },
};
