import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileTextIcon } from "lucide-react";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@/components/ui/message";

const assistantAvatarSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%231a6cc4'/%3E%3Ccircle cx='32' cy='32' r='14' fill='%23ffffff'/%3E%3C/svg%3E";

const userAvatarSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232f855a'/%3E%3Ccircle cx='32' cy='25' r='10' fill='%23ffffff'/%3E%3Cpath d='M16 52c2-9 9-14 16-14s14 5 16 14' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "UI/Message",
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

export const Default: Story = {
  render: (args) => (
    <Message {...args} className="max-w-lg">
      <MessageAvatar>
        <Avatar>
          <AvatarImage src={assistantAvatarSvg} alt="Jolio Assistant" />
          <AvatarFallback className="text-foreground">JA</AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent>
        <MessageHeader>Jolio Assistant</MessageHeader>
        <Bubble variant="muted">
          <BubbleContent>
            All 63 UI primitives are indexed in the registry manifest and ready for preview.
          </BubbleContent>
        </Bubble>
        <MessageFooter>Just now</MessageFooter>
      </MessageContent>
    </Message>
  ),
};

export const Conversation: Story = {
  render: () => (
    <MessageGroup className="max-w-lg gap-4">
      <Message align="end">
        <MessageAvatar>
          <Avatar>
            <AvatarImage src={userAvatarSvg} alt="Workspace author" />
            <AvatarFallback className="text-foreground">WA</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>You</MessageHeader>
          <Bubble variant="default" align="end">
            <BubbleContent>Can you verify the accessibility rules for ItemGroup?</BubbleContent>
          </Bubble>
          <MessageFooter>10:41 AM</MessageFooter>
        </MessageContent>
      </Message>

      <Message align="start">
        <MessageAvatar>
          <Avatar>
            <AvatarImage src={assistantAvatarSvg} alt="Jolio Assistant" />
            <AvatarFallback className="text-foreground">JA</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Jolio Assistant</MessageHeader>
          <Bubble variant="secondary">
            <BubbleContent>
              Yes. Render each Item inside ItemGroup with role=&quot;listitem&quot; and keep
              separators outside the list container.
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
          <MessageFooter>10:42 AM</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  ),
};
