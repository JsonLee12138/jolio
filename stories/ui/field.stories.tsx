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
      <FieldLegend>Workspace settings</FieldLegend>
      <FieldDescription>Configure repository identity and release behavior.</FieldDescription>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-name">Display name</FieldLabel>
          <Input id="field-name" defaultValue="Jolio Registry" />
          <FieldDescription>Shown in registry metadata and Storybook headers.</FieldDescription>
        </Field>
        <FieldSeparator>Options</FieldSeparator>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="field-strict-a11y">Strict accessibility checks</FieldLabel>
            <FieldDescription>Fail Vitest browser runs on axe-core violations.</FieldDescription>
          </FieldContent>
          <Switch id="field-strict-a11y" defaultChecked />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};

export const WithError: Story = {
  render: () => (
    <Field className="w-full max-w-sm" data-invalid="true">
      <FieldLabel htmlFor="field-slug">Package slug</FieldLabel>
      <Input id="field-slug" defaultValue="Invalid Slug!" aria-invalid="true" />
      <FieldError errors={[{ message: "Use lowercase letters, numbers, and hyphens only." }]} />
    </Field>
  ),
};

export const SelectableCardField: Story = {
  render: () => (
    <FieldGroup className="w-full max-w-md">
      <FieldLabel htmlFor="field-card-mode-a">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Mode A Distribution</FieldTitle>
            <FieldDescription>Copy unbundled source files directly into your app.</FieldDescription>
          </FieldContent>
          <Checkbox id="field-card-mode-a" defaultChecked />
        </Field>
      </FieldLabel>
    </FieldGroup>
  ),
};
