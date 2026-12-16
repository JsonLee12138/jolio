import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderOpenIcon, InboxIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Empty",
  component: Empty,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Empty>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Empty className="max-w-md border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>
          <StoryText en="No messages yet" zh="暂无消息" />
        </EmptyTitle>
        <EmptyDescription>
          <StoryText
            en="When agents or collaborators send updates, they will appear in your inbox."
            zh="当智能体或协作者发送更新时，消息会显示在您的收件箱中。"
          />
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon data-icon="inline-start" />
          <StoryText en="New thread" zh="新建会话" />
        </Button>
      </EmptyContent>
    </Empty>
  ),
};

export const Minimal: Story = {
  render: () => (
    <Empty className="max-w-md">
      <EmptyHeader>
        <EmptyMedia>
          <FolderOpenIcon className="size-8 text-muted-foreground" />
        </EmptyMedia>
        <EmptyTitle>
          <StoryText en="No registry files found" zh="未找到注册表文件" />
        </EmptyTitle>
        <EmptyDescription>
          <StoryText en="Adjust your search query or " zh="请调整搜索关键词或" />
          <a href="#reset" onClick={(e) => e.preventDefault()}>
            <StoryText en="reset filters" zh="重置筛选条件" />
          </a>
          <StoryText en=" to view all 63 components." zh="，以查看全部 63 个组件。" />
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
