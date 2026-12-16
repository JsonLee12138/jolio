import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckIcon } from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { StoryText, useStoryLocale } from "../story-i18n";

const avatarBlueSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%231a6cc4'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23ffffff'/%3E%3Cpath d='M14 54c3-10 11-15 18-15s15 5 18 15' fill='%23ffffff'/%3E%3C/svg%3E";

const avatarGreenSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232f855a'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23ffffff'/%3E%3Cpath d='M14 54c3-10 11-15 18-15s15 5 18 15' fill='%23ffffff'/%3E%3C/svg%3E";

const avatarPurpleSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%23805ad5'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23ffffff'/%3E%3Cpath d='M14 54c3-10 11-15 18-15s15 5 18 15' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "UI/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  args: {
    size: "default",
  },
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const { text } = useStoryLocale();

    return (
      <Avatar {...args}>
        <AvatarImage src={avatarBlueSvg} alt={text("Ada Lovelace", "阿达·洛芙莱斯")} />
        <AvatarFallback className="text-foreground">AL</AvatarFallback>
      </Avatar>
    );
  },
};

export const Sizes: Story = {
  render: function SizesStory() {
    const { text } = useStoryLocale();

    return (
      <div className="flex items-center gap-4">
        <Avatar size="sm">
          <AvatarImage src={avatarBlueSvg} alt={text("Small avatar", "小尺寸头像")} />
          <AvatarFallback className="text-foreground">SM</AvatarFallback>
        </Avatar>
        <Avatar size="default">
          <AvatarImage src={avatarGreenSvg} alt={text("Default avatar", "默认尺寸头像")} />
          <AvatarFallback className="text-foreground">MD</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage src={avatarPurpleSvg} alt={text("Large avatar", "大尺寸头像")} />
          <AvatarFallback className="text-foreground">LG</AvatarFallback>
        </Avatar>
      </div>
    );
  },
};

export const Fallback: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar size="sm">
        <AvatarFallback className="text-foreground">JL</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback className="text-foreground">AL</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback className="text-foreground">MK</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const WithBadge: Story = {
  render: function WithBadgeStory() {
    const { text } = useStoryLocale();

    return (
      <div className="flex items-center gap-4">
        <Avatar>
          <AvatarImage src={avatarBlueSvg} alt={text("Verified member", "已认证成员")} />
          <AvatarFallback className="text-foreground">VM</AvatarFallback>
          <AvatarBadge>
            <CheckIcon aria-hidden="true" />
            <span className="sr-only">
              <StoryText en="Verified" zh="已认证" />
            </span>
          </AvatarBadge>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage src={avatarGreenSvg} alt={text("Online member", "在线成员")} />
          <AvatarFallback className="text-foreground">OM</AvatarFallback>
          <AvatarBadge className="bg-emerald-600">
            <span className="sr-only">
              <StoryText en="Online" zh="在线" />
            </span>
          </AvatarBadge>
        </Avatar>
      </div>
    );
  },
};

export const Group: Story = {
  render: function GroupStory() {
    const { text } = useStoryLocale();

    return (
      <AvatarGroup>
        <Avatar>
          <AvatarImage src={avatarBlueSvg} alt={text("Team member 1", "团队成员 1")} />
          <AvatarFallback className="text-foreground">T1</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src={avatarGreenSvg} alt={text("Team member 2", "团队成员 2")} />
          <AvatarFallback className="text-foreground">T2</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src={avatarPurpleSvg} alt={text("Team member 3", "团队成员 3")} />
          <AvatarFallback className="text-foreground">T3</AvatarFallback>
        </Avatar>
        <AvatarGroupCount className="text-foreground">+4</AvatarGroupCount>
      </AvatarGroup>
    );
  },
};
