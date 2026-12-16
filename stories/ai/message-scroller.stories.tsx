import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ai/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageAvatar, MessageContent } from "@/components/ai/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "@/components/ai/message-scroller";
import { StoryText, useStoryLocale } from "../story-i18n";

const botAvatarSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%231a6cc4'/%3E%3Ccircle cx='32' cy='32' r='12' fill='%23ffffff'/%3E%3C/svg%3E";

interface DemoScrollerMessage {
  id: string;
  align: "start" | "end";
  number: number;
  kind: "initial" | "followup";
}

const initialMessages: DemoScrollerMessage[] = Array.from({ length: 10 }, (_, index) => ({
  id: `msg-${index + 1}`,
  align: index % 2 === 0 ? "start" : "end",
  number: index + 1,
  kind: "initial",
}));

const meta = {
  title: "AI/MessageScroller",
  component: MessageScroller,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof MessageScroller>;

export default meta;

type Story = StoryObj<typeof meta>;

function MessageScrollerList({ messages }: { messages: DemoScrollerMessage[] }) {
  const { text } = useStoryLocale();

  return (
    <MessageScroller>
      <MessageScrollerViewport
        aria-label={text("Conversation messages", "会话消息")}
        tabIndex={0}
        className="p-3"
      >
        <MessageScrollerContent className="gap-3">
          {messages.map((item, idx) => (
            <MessageScrollerItem
              key={item.id}
              messageId={item.id}
              scrollAnchor={idx === messages.length - 1}
            >
              <Message align={item.align}>
                {item.align === "start" ? (
                  <MessageAvatar>
                    <Avatar size="sm">
                      <AvatarImage src={botAvatarSvg} alt={text("Assistant", "助手")} />
                      <AvatarFallback className="text-foreground">AI</AvatarFallback>
                    </Avatar>
                  </MessageAvatar>
                ) : null}
                <MessageContent>
                  <Bubble
                    variant={item.align === "end" ? "default" : "secondary"}
                    align={item.align}
                  >
                    <BubbleContent>
                      {item.kind === "initial"
                        ? text(
                            `Message ${item.number}: Checking registry build, component stories, and Chromium interaction coverage.`,
                            `第 ${item.number} 条消息：正在检查注册表构建、组件故事和 Chromium 交互覆盖率。`,
                          )
                        : text(
                            `Message ${item.number}: Appended follow-up response.`,
                            `第 ${item.number} 条消息：已追加后续回复。`,
                          )}
                    </BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton direction="end" />
    </MessageScroller>
  );
}

export const Default: Story = {
  render: () => (
    <MessageScrollerProvider defaultScrollPosition="end">
      <div className="h-80 max-w-lg rounded-xl border">
        <MessageScrollerList messages={initialMessages} />
      </div>
    </MessageScrollerProvider>
  ),
};

function ScrollerControls({ onAppend }: { onAppend: () => void }) {
  const { scrollToStart } = useMessageScroller();

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => scrollToStart({ behavior: "instant" })}
      >
        <StoryText en="Scroll to top" zh="滚动到顶部" />
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={onAppend}>
        <StoryText en="Append message" zh="追加消息" />
      </Button>
    </div>
  );
}

function InteractiveMessageScrollerDemo() {
  const [messages, setMessages] = React.useState(initialMessages);

  const handleAppend = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${prev.length + 1}`,
        align: "start",
        number: prev.length + 1,
        kind: "followup",
      },
    ]);
  };

  return (
    <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
      <div className="flex max-w-lg flex-col gap-3">
        <ScrollerControls onAppend={handleAppend} />
        <div className="h-80 rounded-xl border">
          <MessageScrollerList messages={messages} />
        </div>
      </div>
    </MessageScrollerProvider>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveMessageScrollerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const viewport = canvas.getByLabelText("Conversation messages");
    const scrollTopButton = canvas.getByRole("button", { name: "Scroll to top" });
    const appendButton = canvas.getByRole("button", { name: "Append message" });
    const scrollToEndButton = canvas.getByRole("button", { name: "Scroll to end" });

    await waitFor(() => expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight), {
      timeout: 3000,
    });

    await userEvent.click(scrollTopButton);

    await waitFor(
      async () => {
        await expect(scrollToEndButton).toHaveAttribute("data-active", "true");
      },
      { timeout: 3000 },
    );

    await userEvent.click(scrollToEndButton);

    await waitFor(
      async () => {
        await expect(scrollToEndButton).toHaveAttribute("data-active", "false");
      },
      { timeout: 3000 },
    );

    await userEvent.click(appendButton);
    await expect(canvas.getByText("Message 11: Appended follow-up response.")).toBeInTheDocument();
  },
};
