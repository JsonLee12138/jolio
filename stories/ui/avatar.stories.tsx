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
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src={avatarBlueSvg} alt="Ada Lovelace" />
      <AvatarFallback className="text-foreground">AL</AvatarFallback>
    </Avatar>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar size="sm">
        <AvatarImage src={avatarBlueSvg} alt="Small avatar" />
        <AvatarFallback className="text-foreground">SM</AvatarFallback>
      </Avatar>
      <Avatar size="default">
        <AvatarImage src={avatarGreenSvg} alt="Default avatar" />
        <AvatarFallback className="text-foreground">MD</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src={avatarPurpleSvg} alt="Large avatar" />
        <AvatarFallback className="text-foreground">LG</AvatarFallback>
      </Avatar>
    </div>
  ),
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
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarImage src={avatarBlueSvg} alt="Verified member" />
        <AvatarFallback className="text-foreground">VM</AvatarFallback>
        <AvatarBadge>
          <CheckIcon aria-hidden="true" />
          <span className="sr-only">Verified</span>
        </AvatarBadge>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src={avatarGreenSvg} alt="Online member" />
        <AvatarFallback className="text-foreground">OM</AvatarFallback>
        <AvatarBadge className="bg-emerald-600">
          <span className="sr-only">Online</span>
        </AvatarBadge>
      </Avatar>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <AvatarGroup>
      <Avatar>
        <AvatarImage src={avatarBlueSvg} alt="Team member 1" />
        <AvatarFallback className="text-foreground">T1</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src={avatarGreenSvg} alt="Team member 2" />
        <AvatarFallback className="text-foreground">T2</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src={avatarPurpleSvg} alt="Team member 3" />
        <AvatarFallback className="text-foreground">T3</AvatarFallback>
      </Avatar>
      <AvatarGroupCount className="text-foreground">+4</AvatarGroupCount>
    </AvatarGroup>
  ),
};
