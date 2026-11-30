import type { Meta, StoryObj } from "@storybook/react-vite";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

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
  render: () => (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-[220px] w-full max-w-md rounded-lg border"
    >
      <ResizablePanel defaultSize={35} minSize={20}>
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Sidebar
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize sidebar and content panels" />
      <ResizablePanel defaultSize={65}>
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Content
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ResizablePanelGroup
      orientation="vertical"
      className="h-[220px] w-full max-w-md rounded-lg border"
    >
      <ResizablePanel defaultSize={40} minSize={25} className="overflow-hidden!">
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Header Pane
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize header and footer panes" />
      <ResizablePanel defaultSize={60} className="overflow-hidden!">
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Console Pane
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const Nested: Story = {
  render: () => (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-[220px] w-full max-w-md rounded-lg border"
    >
      <ResizablePanel defaultSize={40}>
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Explorer
        </div>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize explorer and workspace" />
      <ResizablePanel defaultSize={60}>
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize={55}>
            <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
              Editor
            </div>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize editor and terminal" />
          <ResizablePanel defaultSize={45}>
            <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
              Terminal
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};
