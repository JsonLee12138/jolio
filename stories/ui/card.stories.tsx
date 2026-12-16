import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StoryText, useStoryLocale } from "../story-i18n";

const COVER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 320'%3E%3Cdefs%3E%3ClinearGradient id='cardGrad' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231a6cc4'/%3E%3Cstop offset='100%25' stop-color='%23805ad5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='320' fill='url(%23cardGrad)'/%3E%3Ccircle cx='160' cy='160' r='76' fill='%23ffffff' fill-opacity='0.2'/%3E%3Ccircle cx='460' cy='140' r='110' fill='%23ffffff' fill-opacity='0.14'/%3E%3C/svg%3E";

const meta = {
  title: "UI/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <StoryText en="Create project" zh="创建项目" />
        </CardTitle>
        <CardDescription>
          <StoryText en="Deploy your new workspace in one click." zh="一键部署您的新工作区。" />
        </CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            <StoryText en="Docs" zh="文档" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="card-project-name">
            <StoryText en="Project name" zh="项目名称" />
          </Label>
          <Input id="card-project-name" defaultValue="jolio-design-system" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="card-project-region">
            <StoryText en="Region" zh="区域" />
          </Label>
          <Input id="card-project-region" defaultValue="us-west-2" />
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button variant="outline">
          <StoryText en="Cancel" zh="取消" />
        </Button>
        <Button>
          <StoryText en="Deploy" zh="部署" />
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const SmallSize: Story = {
  render: () => (
    <Card size="sm" className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>
          <StoryText en="Compact summary" zh="紧凑摘要" />
        </CardTitle>
        <CardDescription>
          <StoryText en="Last synced 2 minutes ago." zh="上次同步于 2 分钟前。" />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          <StoryText
            en="63 components indexed and ready for distribution."
            zh="已索引 63 个组件，随时可用于分发。"
          />
        </p>
      </CardContent>
      <CardFooter>
        <Button size="sm" className="w-full">
          <StoryText en="Sync registry" zh="同步注册表" />
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const WithMedia: Story = {
  render: function WithMediaStory() {
    const { text } = useStoryLocale();

    return (
      <Card className="w-full max-w-sm">
        <img
          src={COVER_IMAGE}
          alt={text("Gradient showcase banner for Jolio UI", "Jolio UI 渐变展示横幅")}
          className="aspect-video w-full object-cover"
        />
        <CardHeader>
          <CardTitle>
            <StoryText en="Design tokens v2" zh="设计令牌 v2" />
          </CardTitle>
          <CardDescription>
            <StoryText
              en="Updated color ramp and spacing scale across Base UI."
              zh="全面更新 Base UI 的色阶与间距比例。"
            />
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-end">
          <Button variant="outline" size="sm">
            <StoryText en="Explore tokens" zh="浏览令牌" />
          </Button>
        </CardFooter>
      </Card>
    );
  },
};
