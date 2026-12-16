import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRightIcon, CheckCircle2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: {
    children: "Badge",
    variant: "default",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "destructive", "outline", "ghost", "link"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Base Nova",
  },
  render: function DefaultStory(args) {
    const { localizeArg } = useStoryLocale();

    return <Badge {...args}>{localizeArg(args.children, "Base Nova", "基础新星")}</Badge>;
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="default">
        <StoryText en="Default" zh="默认" />
      </Badge>
      <Badge variant="secondary">
        <StoryText en="Secondary" zh="次要" />
      </Badge>
      <Badge variant="destructive">
        <StoryText en="Destructive" zh="危险" />
      </Badge>
      <Badge variant="outline">
        <StoryText en="Outline" zh="描边" />
      </Badge>
      <Badge variant="ghost">
        <StoryText en="Ghost" zh="幽灵" />
      </Badge>
      <Badge variant="link">
        <StoryText en="Link" zh="链接" />
      </Badge>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">
        <CheckCircle2Icon data-icon="inline-start" />
        <StoryText en="Verified" zh="已验证" />
      </Badge>
      <Badge
        variant="outline"
        render={<a href="#release-notes" onClick={(e) => e.preventDefault()} />}
      >
        <StoryText en="Release Notes" zh="发布说明" />
        <ArrowUpRightIcon data-icon="inline-end" />
      </Badge>
    </div>
  ),
};
