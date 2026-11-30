import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";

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
      <Label htmlFor="native-select-role">Member role</Label>
      <NativeSelect id="native-select-role" defaultValue="editor">
        <NativeSelectOption value="viewer">Viewer</NativeSelectOption>
        <NativeSelectOption value="editor">Editor</NativeSelectOption>
        <NativeSelectOption value="admin">Admin</NativeSelectOption>
      </NativeSelect>
    </div>
  ),
};

export const GroupedAndSizes: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="native-select-sm">Small grouped select</Label>
        <NativeSelect id="native-select-sm" size="sm" defaultValue="vite">
          <NativeSelectOptGroup label="Build Tools">
            <NativeSelectOption value="vite">Vite+</NativeSelectOption>
            <NativeSelectOption value="rolldown">Rolldown</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Testing">
            <NativeSelectOption value="vitest">Vitest</NativeSelectOption>
            <NativeSelectOption value="playwright">Playwright</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="native-select-disabled">Disabled select</Label>
        <NativeSelect id="native-select-disabled" defaultValue="locked" disabled>
          <NativeSelectOption value="locked">Locked option</NativeSelectOption>
        </NativeSelect>
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  args: {
    onChange: fn(),
  },
  render: (args) => (
    <div className="space-y-1.5">
      <Label htmlFor="native-select-interactive">Deployment target</Label>
      <NativeSelect id="native-select-interactive" defaultValue="preview" {...args}>
        <NativeSelectOption value="preview">Preview</NativeSelectOption>
        <NativeSelectOption value="staging">Staging</NativeSelectOption>
        <NativeSelectOption value="production">Production</NativeSelectOption>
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
