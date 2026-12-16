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
import { StoryText, useStoryLocale } from "../story-i18n";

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
        <ItemTitle>
          <StoryText en="Accessibility checks enabled" zh="已启用无障碍检查" />
        </ItemTitle>
        <ItemDescription className="text-foreground/75">
          <StoryText
            en="All interactive stories enforce strict axe-core verification in Chromium."
            zh="所有交互示例均在 Chromium 中强制执行严格的 axe-core 校验。"
          />
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          <StoryText en="Inspect" zh="查看" />
        </Button>
      </ItemActions>
    </Item>
  ),
};

export const GroupList: Story = {
  render: function ItemGroupList() {
    const { text } = useStoryLocale();

    return (
      <ItemGroup className="max-w-md">
        <Item render={<div role="listitem" />} variant="outline">
          <ItemMedia variant="icon">
            <FileCode2Icon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>button.tsx</ItemTitle>
            <ItemDescription>
              <StoryText
                en="Primary button variants with Base UI render support."
                zh="支持 Base UI render 的主按钮变体。"
              />
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={text("Open button.tsx", "打开 button.tsx")}
            >
              <ChevronRightIcon />
            </Button>
          </ItemActions>
        </Item>
        <Item render={<div role="listitem" />} variant="muted">
          <ItemMedia variant="image">
            <img src={thumbnailSvg} alt={text("Design system preview", "设计系统预览")} />
          </ItemMedia>
          <ItemContent>
            <ItemHeader>
              <ItemTitle>design-tokens.svg</ItemTitle>
              <span className="text-xs text-foreground/75">4.2 KB</span>
            </ItemHeader>
            <ItemDescription className="text-foreground/75">
              <StoryText
                en="Synced Base Nova palette tokens and semantic surface colors."
                zh="已同步 Base Nova 调色板令牌与语义化表面色彩。"
              />
            </ItemDescription>
            <ItemFooter>
              <span className="text-xs text-foreground/75">
                <StoryText en="Updated 2m ago" zh="2 分钟前更新" />
              </span>
            </ItemFooter>
          </ItemContent>
        </Item>
      </ItemGroup>
    );
  },
};

export const WithSeparator: Story = {
  render: () => (
    <div className="flex max-w-md flex-col rounded-xl border p-2">
      <Item size="sm">
        <ItemContent>
          <ItemTitle>Storybook 10 CSF3</ItemTitle>
          <ItemDescription>
            <StoryText
              en="Typed stories with play assertions and autodocs."
              zh="包含 play 断言与自动文档的类型化示例。"
            />
          </ItemDescription>
        </ItemContent>
      </Item>
      <ItemSeparator />
      <Item size="sm">
        <ItemContent>
          <ItemTitle>
            <StoryText en="Playwright E2E" zh="Playwright 端到端测试" />
          </ItemTitle>
          <ItemDescription>
            <StoryText
              en="Catalog smoke tests validating all 63 UI entries."
              zh="验证全部 63 个 UI 条目的目录冒烟测试。"
            />
          </ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};
