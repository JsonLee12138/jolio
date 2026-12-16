import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Field",
  component: Field,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Field>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <FieldSet className="w-full max-w-md">
      <FieldLegend>
        <StoryText en="Workspace settings" zh="工作区设置" />
      </FieldLegend>
      <FieldDescription>
        <StoryText
          en="Configure repository identity and release behavior."
          zh="配置仓库标识与发布行为。"
        />
      </FieldDescription>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-name">
            <StoryText en="Display name" zh="显示名称" />
          </FieldLabel>
          <Input id="field-name" defaultValue="Jolio Registry" />
          <FieldDescription>
            <StoryText
              en="Shown in registry metadata and Storybook headers."
              zh="将显示在注册表元数据和 Storybook 顶部标题中。"
            />
          </FieldDescription>
        </Field>
        <FieldSeparator>
          <StoryText en="Options" zh="选项" />
        </FieldSeparator>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="field-strict-a11y">
              <StoryText en="Strict accessibility checks" zh="严格无障碍检查" />
            </FieldLabel>
            <FieldDescription>
              <StoryText
                en="Fail Vitest browser runs on axe-core violations."
                zh="当出现 axe-core 违规时使 Vitest 浏览器测试失败。"
              />
            </FieldDescription>
          </FieldContent>
          <Switch id="field-strict-a11y" defaultChecked />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};

export const WithError: Story = {
  render: function WithErrorStory() {
    const { text } = useStoryLocale();

    return (
      <Field className="w-full max-w-sm" data-invalid="true">
        <FieldLabel htmlFor="field-slug">
          <StoryText en="Package slug" zh="包标识（Slug）" />
        </FieldLabel>
        <Input id="field-slug" defaultValue="Invalid Slug!" aria-invalid="true" />
        <FieldError
          errors={[
            {
              message: text(
                "Use lowercase letters, numbers, and hyphens only.",
                "请仅使用小写字母、数字和连字符。",
              ),
            },
          ]}
        />
      </Field>
    );
  },
};

export const SelectableCardField: Story = {
  render: () => (
    <FieldGroup className="w-full max-w-md">
      <FieldLabel htmlFor="field-card-mode-a">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>
              <StoryText en="Mode A Distribution" zh="Mode A 分发模式" />
            </FieldTitle>
            <FieldDescription>
              <StoryText
                en="Copy unbundled source files directly into your app."
                zh="直接将未打包的源文件复制到您的应用中。"
              />
            </FieldDescription>
          </FieldContent>
          <Checkbox id="field-card-mode-a" defaultChecked />
        </Field>
      </FieldLabel>
    </FieldGroup>
  ),
};
