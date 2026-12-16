import type { Meta, StoryObj } from "@storybook/react-vite";
import { MinusIcon, PlusIcon, RotateCcwIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/ButtonGroup",
  component: ButtonGroup,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory() {
    const { text } = useStoryLocale();

    return (
      <ButtonGroup aria-label={text("Document actions", "文档操作")}>
        <Button variant="outline">
          <StoryText en="Archive" zh="归档" />
        </Button>
        <Button variant="outline">
          <StoryText en="Report" zh="举报" />
        </Button>
        <Button variant="outline">
          <StoryText en="Snooze" zh="稍后提醒" />
        </Button>
      </ButtonGroup>
    );
  },
};

export const WithSeparatorAndText: Story = {
  render: function WithSeparatorAndTextStory() {
    const { text } = useStoryLocale();

    return (
      <ButtonGroup aria-label={text("Protocol and URL prefix", "协议与网址前缀")}>
        <ButtonGroupText>https://</ButtonGroupText>
        <ButtonGroupSeparator />
        <Button variant="outline">
          <StoryText en="Copy URL" zh="复制链接" />
        </Button>
        <Button variant="outline" size="icon" aria-label={text("Refresh URL", "刷新链接")}>
          <RotateCcwIcon />
        </Button>
      </ButtonGroup>
    );
  },
};

export const Vertical: Story = {
  render: function VerticalStory() {
    const { text } = useStoryLocale();

    return (
      <ButtonGroup orientation="vertical" aria-label={text("Canvas zoom controls", "画布缩放控制")}>
        <Button variant="outline" size="icon" aria-label={text("Zoom in", "放大")}>
          <PlusIcon />
        </Button>
        <Button variant="outline" size="icon" aria-label={text("Zoom out", "缩小")}>
          <MinusIcon />
        </Button>
        <Button variant="outline" size="icon" aria-label={text("Reset zoom", "重置缩放")}>
          <RotateCcwIcon />
        </Button>
      </ButtonGroup>
    );
  },
};

export const WithInput: Story = {
  render: function WithInputStory() {
    const { text } = useStoryLocale();

    return (
      <ButtonGroup className="w-full max-w-sm" aria-label={text("Search registry", "搜索注册表")}>
        <Input
          aria-label={text("Search components", "搜索组件")}
          placeholder={text("Search components...", "搜索组件...")}
        />
        <Button variant="outline" size="icon" aria-label={text("Submit search", "提交搜索")}>
          <SearchIcon />
        </Button>
      </ButtonGroup>
    );
  },
};
