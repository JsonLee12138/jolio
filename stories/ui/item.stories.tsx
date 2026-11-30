import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronRightIcon, FileCode2Icon, ShieldCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";

const thumbnailSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%231a6cc4'/%3E%3Cpath d='M18 42l10-14 8 10 6-8 8 12H18z' fill='%23ffffff'/%3E%3Ccircle cx='24' cy='22' r='4' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "UI/Item",
  component: Item,
  tags: ["autodocs"],
  args: {
    variant: "outline",
    size: "default",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline", "muted"],
    },
    size: {
      control: "select",
      options: ["default", "sm", "xs"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Item {...args} className="max-w-md">
      <ItemMedia variant="icon">
        <ShieldCheckIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Accessibility checks enabled</ItemTitle>
        <ItemDescription className="text-foreground/75">
          All interactive stories enforce strict axe-core verification in Chromium.
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          Inspect
        </Button>
      </ItemActions>
    </Item>
  ),
};

export const GroupList: Story = {
  render: () => (
    <ItemGroup className="max-w-md">
      <Item render={<div role="listitem" />} variant="outline">
        <ItemMedia variant="icon">
          <FileCode2Icon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>button.tsx</ItemTitle>
          <ItemDescription>Primary button variants with Base UI render support.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="icon-sm" aria-label="Open button.tsx">
            <ChevronRightIcon />
          </Button>
        </ItemActions>
      </Item>
      <Item render={<div role="listitem" />} variant="muted">
        <ItemMedia variant="image">
          <img src={thumbnailSvg} alt="Design system preview" />
        </ItemMedia>
        <ItemContent>
          <ItemHeader>
            <ItemTitle>design-tokens.svg</ItemTitle>
            <span className="text-xs text-foreground/75">4.2 KB</span>
          </ItemHeader>
          <ItemDescription className="text-foreground/75">
            Synced Base Nova palette tokens and semantic surface colors.
          </ItemDescription>
          <ItemFooter>
            <span className="text-xs text-foreground/75">Updated 2m ago</span>
          </ItemFooter>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
};

export const WithSeparator: Story = {
  render: () => (
    <div className="flex max-w-md flex-col rounded-xl border p-2">
      <Item size="sm">
        <ItemContent>
          <ItemTitle>Storybook 10 CSF3</ItemTitle>
          <ItemDescription>Typed stories with play assertions and autodocs.</ItemDescription>
        </ItemContent>
      </Item>
      <ItemSeparator />
      <Item size="sm">
        <ItemContent>
          <ItemTitle>Playwright E2E</ItemTitle>
          <ItemDescription>Catalog smoke tests validating all 63 UI entries.</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};
