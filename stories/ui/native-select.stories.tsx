import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/NativeSelect",
  component: NativeSelect,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="space-y-1.5">
      <Label htmlFor="native-select-role">
        <StoryText en="Member role" zh="成员角色" />
      </Label>
      <NativeSelect id="native-select-role" defaultValue="editor">
        <NativeSelectOption value="viewer">
          <StoryText en="Viewer" zh="访客" />
        </NativeSelectOption>
        <NativeSelectOption value="editor">
          <StoryText en="Editor" zh="编辑者" />
        </NativeSelectOption>
        <NativeSelectOption value="admin">
          <StoryText en="Admin" zh="管理员" />
        </NativeSelectOption>
      </NativeSelect>
    </div>
  ),
};

export const GroupedAndSizes: Story = {
  render: function GroupedNativeSelect() {
    const { text } = useStoryLocale();

    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="native-select-sm">
            <StoryText en="Small grouped select" zh="小尺寸分组选择" />
          </Label>
          <NativeSelect id="native-select-sm" size="sm" defaultValue="vite">
            <NativeSelectOptGroup label={text("Build Tools", "构建工具")}>
              <NativeSelectOption value="vite">Vite+</NativeSelectOption>
              <NativeSelectOption value="rolldown">Rolldown</NativeSelectOption>
            </NativeSelectOptGroup>
            <NativeSelectOptGroup label={text("Testing", "测试工具")}>
              <NativeSelectOption value="vitest">Vitest</NativeSelectOption>
              <NativeSelectOption value="playwright">Playwright</NativeSelectOption>
            </NativeSelectOptGroup>
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="native-select-disabled">
            <StoryText en="Disabled select" zh="禁用选择" />
          </Label>
          <NativeSelect id="native-select-disabled" defaultValue="locked" disabled>
            <NativeSelectOption value="locked">
              <StoryText en="Locked option" zh="锁定选项" />
            </NativeSelectOption>
          </NativeSelect>
        </div>
      </div>
    );
  },
};

export const Interactive: Story = {
  args: {
    onChange: fn(),
  },
  render: (args) => (
    <div className="space-y-1.5">
      <Label htmlFor="native-select-interactive">
        <StoryText en="Deployment target" zh="部署环境" />
      </Label>
      <NativeSelect id="native-select-interactive" defaultValue="preview" {...args}>
        <NativeSelectOption value="preview">
          <StoryText en="Preview" zh="预览环境" />
        </NativeSelectOption>
        <NativeSelectOption value="staging">
          <StoryText en="Staging" zh="预发布环境" />
        </NativeSelectOption>
        <NativeSelectOption value="production">
          <StoryText en="Production" zh="生产环境" />
        </NativeSelectOption>
      </NativeSelect>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Deployment target" });

    await expect(select).toHaveValue("preview");
    await userEvent.selectOptions(select, "production");
    await expect(select).toHaveValue("production");
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};
