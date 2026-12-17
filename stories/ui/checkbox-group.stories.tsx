import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { z } from "zod";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckboxGroup } from "@/components/ui/checkbox-group";
import { StoryText, useStoryLocale } from "../story-i18n";

const ChannelSchema = z.enum(["email", "sms", "push", "webhook"]);

const meta = {
  title: "UI/CheckboxGroup",
  component: CheckboxGroup,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultCheckboxGroup() {
    const { text } = useStoryLocale();
    const [channels, setChannels] = React.useState<string[]>(["email"]);

    return (
      <div className="space-y-3">
        <CheckboxGroup
          aria-label={text("Notification channels", "通知渠道")}
          orientation="horizontal"
          showCheckAll
          checkAllLabel={text("All channels", "全部渠道")}
          options={[
            { label: text("Email", "邮件"), value: "email" },
            { label: text("SMS", "短信"), value: "sms" },
            { label: text("Push", "推送"), value: "push" },
          ]}
          value={channels}
          onValueChange={setChannels}
        />
        <div className="text-xs text-muted-foreground" data-testid="selected-channels">
          {channels.join(", ") || text("None", "无")}
        </div>
      </div>
    );
  },
};

export const EnumAndAsync: Story = {
  render: function EnumAndAsyncCheckboxGroup() {
    const { text } = useStoryLocale();

    const [selectedEnums, setSelectedEnums] = React.useState<Array<z.infer<typeof ChannelSchema>>>([
      "email",
    ]);

    const [asyncSelected, setAsyncSelected] = React.useState<number[]>([1]);

    const loadPermissions = React.useCallback(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 40));

      return [
        { id: 1, title: "Read Users" },
        { id: 2, title: "Write Users" },
        { id: 3, title: "Billing Admin" },
      ];
    }, []);

    return (
      <div className="grid max-w-md gap-6">
        <div className="space-y-2" data-testid="enum-group">
          <div className="text-sm font-medium">
            <StoryText en="Zod enum + Select all" zh="Zod 枚举 + 全选" />
          </div>
          <CheckboxGroup
            aria-label={text("Enum channels", "枚举渠道")}
            options={ChannelSchema}
            showCheckAll
            checkAllLabel={text("Select all channels", "全选渠道")}
            orientation="horizontal"
            value={selectedEnums}
            onValueChange={setSelectedEnums}
          />
        </div>

        <div className="space-y-2" data-testid="async-group">
          <div className="text-sm font-medium">
            <StoryText en="Async loadOptions + fieldNames" zh="异步加载 + fieldNames" />
          </div>
          <CheckboxGroup
            aria-label={text("Permissions", "权限")}
            fieldNames={{ label: "title", value: "id" }}
            loadOptions={loadPermissions}
            value={asyncSelected}
            onValueChange={setAsyncSelected}
          />
          <div className="text-xs text-muted-foreground" data-testid="async-selected-ids">
            {asyncSelected.join(",")}
          </div>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const enumSection = within(canvas.getByTestId("enum-group"));

    const selectAll = enumSection.getByRole("checkbox", { name: "Select all channels" });
    await expect(selectAll).toHaveAttribute("data-indeterminate");

    await userEvent.click(selectAll);
    await expect(selectAll).toHaveAttribute("aria-checked", "true");
    await expect(enumSection.getByRole("checkbox", { name: "webhook" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    const asyncSection = within(canvas.getByTestId("async-group"));
    const writeUsers = await asyncSection.findByRole("checkbox", { name: "Write Users" });
    await userEvent.click(writeUsers);
    await expect(canvas.getByTestId("async-selected-ids")).toHaveTextContent("1,2");
  },
};

export const CompoundMode: Story = {
  render: function CompoundCheckboxGroup() {
    const { text } = useStoryLocale();
    const [values, setValues] = React.useState<string[]>(["read"]);

    return (
      <CheckboxGroup
        aria-label={text("Access scopes", "访问范围")}
        value={values}
        onValueChange={setValues}
        allValues={["read", "write", "delete"]}
      >
        <Checkbox parent label={text("All scopes", "全部权限")} />
        <div className="ml-4 flex flex-col gap-2">
          <Checkbox value="read" label={text("Read", "读取")} />
          <Checkbox value="write" label={text("Write", "写入")} />
          <Checkbox value="delete" label={text("Delete", "删除")} />
        </div>
      </CheckboxGroup>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const parent = canvas.getByRole("checkbox", { name: "All scopes" });
    await expect(parent).toHaveAttribute("data-indeterminate");

    await userEvent.click(parent);
    await expect(parent).toHaveAttribute("aria-checked", "true");
    await expect(canvas.getByRole("checkbox", { name: "Delete" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  },
};
