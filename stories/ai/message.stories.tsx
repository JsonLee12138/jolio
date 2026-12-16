import type * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileTextIcon } from "lucide-react";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ai/attachment";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ai/bubble";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@/components/ai/message";
import { StoryText, useStoryLocale } from "../story-i18n";

const assistantAvatarSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%231a6cc4'/%3E%3Ccircle cx='32' cy='32' r='14' fill='%23ffffff'/%3E%3C/svg%3E";

const userAvatarSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232f855a'/%3E%3Ccircle cx='32' cy='25' r='10' fill='%23ffffff'/%3E%3Cpath d='M16 52c2-9 9-14 16-14s14 5 16 14' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "AI/Message",
  component: Message,
  tags: ["autodocs"],
  args: {
    align: "start",
  },
  argTypes: {
    align: {
      control: "select",
      options: ["start", "end"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Message>;

export default meta;

type Story = StoryObj<typeof meta>;

function DefaultMessageDemo(args: React.ComponentProps<typeof Message>) {
  const { text } = useStoryLocale();

  return (
    <Message {...args} className="max-w-lg">
      <MessageAvatar>
        <Avatar>
          <AvatarImage src={assistantAvatarSvg} alt={text("Jolio Assistant", "Jolio 助手")} />
          <AvatarFallback className="text-foreground">JA</AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent>
        <MessageHeader>
          <StoryText en="Jolio Assistant" zh="Jolio 助手" />
        </MessageHeader>
        <Bubble variant="muted">
          <BubbleContent>
            <StoryText
              en="All 63 UI primitives are indexed in the registry manifest and ready for preview."
              zh="全部 63 个 UI 基础组件已收录至注册表清单并可随时预览。"
            />
          </BubbleContent>
        </Bubble>
        <MessageFooter>
          <StoryText en="Just now" zh="刚刚" />
        </MessageFooter>
      </MessageContent>
    </Message>
  );
}

export const Default: Story = {
  render: (args) => <DefaultMessageDemo {...args} />,
};

function ConversationMessageDemo() {
  const { text } = useStoryLocale();

  return (
    <MessageGroup className="max-w-lg gap-4">
      <Message align="end">
        <MessageAvatar>
          <Avatar>
            <AvatarImage src={userAvatarSvg} alt={text("Workspace author", "工作区作者")} />
            <AvatarFallback className="text-foreground">WA</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <StoryText en="You" zh="你" />
          </MessageHeader>
          <Bubble variant="default" align="end">
            <BubbleContent>
              <StoryText
                en="Can you verify the accessibility rules for ItemGroup?"
                zh="能帮我确认一下 ItemGroup 的无障碍规则吗？"
              />
            </BubbleContent>
          </Bubble>
          <MessageFooter>
            <StoryText en="10:41 AM" zh="上午 10:41" />
          </MessageFooter>
        </MessageContent>
      </Message>

      <Message align="start">
        <MessageAvatar>
          <Avatar>
            <AvatarImage src={assistantAvatarSvg} alt={text("Jolio Assistant", "Jolio 助手")} />
            <AvatarFallback className="text-foreground">JA</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <StoryText en="Jolio Assistant" zh="Jolio 助手" />
          </MessageHeader>
          <Bubble variant="secondary">
            <BubbleContent>
              <StoryText
                en='Yes. Render each Item inside ItemGroup with role="listitem" and keep separators outside the list container.'
                zh='可以。请在 ItemGroup 中为每个 Item 渲染 role="listitem"，并将分隔符保持在列表容器外部。'
              />
            </BubbleContent>
          </Bubble>
          <Attachment className="max-w-xs">
            <AttachmentMedia variant="icon">
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>a11y-checklist.md</AttachmentTitle>
              <AttachmentDescription>6.1 KB</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
          <MessageFooter>
            <StoryText en="10:42 AM" zh="上午 10:42" />
          </MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}

export const Conversation: Story = {
  render: () => <ConversationMessageDemo />,
};
