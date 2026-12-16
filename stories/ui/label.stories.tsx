import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Label",
  component: Label,
  tags: ["autodocs"],
  args: {
    children: "Field label",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Label>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultLabel(args) {
    const { localizeArg } = useStoryLocale();

    const labelText =
      args.children === "Field label" ? (
        <StoryText en="Workspace handle" zh="工作区标识" />
      ) : (
        localizeArg(args.children, "Field label", "字段标签")
      );

    return (
      <div className="w-full max-w-xs space-y-1.5">
        <Label {...args} htmlFor="label-input-demo">
          {labelText}
        </Label>
        <Input id="label-input-demo" placeholder="jolio-design" />
      </div>
    );
  },
};

export const WithCheckbox: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Checkbox id="label-checkbox-demo" defaultChecked />
      <Label htmlFor="label-checkbox-demo">
        <StoryText en="Subscribe to changelog updates" zh="订阅更新日志通知" />
      </Label>
    </div>
  ),
};

export const DisabledPeer: Story = {
  render: function DisabledPeerLabel() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-xs space-y-1.5">
        <Input
          id="label-disabled-peer"
          className="peer"
          defaultValue={text("Locked value", "锁定值")}
          disabled
        />
        <Label htmlFor="label-disabled-peer">
          <StoryText en="Locked field (peer-disabled)" zh="锁定字段（peer-disabled）" />
        </Label>
      </div>
    );
  },
};
