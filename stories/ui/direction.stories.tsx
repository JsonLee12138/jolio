import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { DirectionProvider, useDirection } from "@/components/ui/direction";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StoryText, useStoryLocale } from "../story-i18n";

interface DirectionPreviewProps {
  dir: "ltr" | "rtl";
}

function DirectionPreview({ dir }: DirectionPreviewProps) {
  const activeDirection = useDirection();
  const { text } = useStoryLocale();

  return (
    <div dir={dir} className="w-full max-w-md space-y-4 rounded-lg border p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          <StoryText en="Active Base UI direction" zh="当前 Base UI 方向" />
        </span>
        <span className="font-mono font-medium text-foreground">{activeDirection}</span>
      </div>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview" className="text-foreground/80 data-active:text-foreground">
            {dir === "rtl" ? "نظرة عامة" : <StoryText en="Overview" zh="概览" />}
          </TabsTrigger>
          <TabsTrigger value="tokens" className="text-foreground/80 data-active:text-foreground">
            {dir === "rtl" ? "الرموز" : <StoryText en="Tokens" zh="令牌" />}
          </TabsTrigger>
          <TabsTrigger value="motion" className="text-foreground/80 data-active:text-foreground">
            {dir === "rtl" ? "الحركة" : <StoryText en="Motion" zh="动效" />}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-2 text-sm text-muted-foreground">
          {dir === "rtl" ? (
            "يدعم المزوّد محاذاة القراءة والتنقل بلوحة المفاتيح من اليمين إلى اليسار."
          ) : (
            <StoryText
              en="DirectionProvider aligns keyboard arrow navigation and layout flow left-to-right."
              zh="DirectionProvider 将键盘方向键导航与布局流向对齐为从左到右。"
            />
          )}
        </TabsContent>
        <TabsContent value="tokens" className="pt-2 text-sm text-muted-foreground">
          {dir === "rtl" ? (
            "متغيرات الألوان والمسافات الجاهزة."
          ) : (
            <StoryText en="Semantic color and spacing tokens." zh="语义化颜色与间距令牌。" />
          )}
        </TabsContent>
        <TabsContent value="motion" className="pt-2 text-sm text-muted-foreground">
          {dir === "rtl" ? (
            "انتقالات سلسة متوافقة مع الاتجاه."
          ) : (
            <StoryText en="Direction-aware spring transitions." zh="支持方向感知的弹簧过渡动效。" />
          )}
        </TabsContent>
      </Tabs>
      <ButtonGroup aria-label={text("Directional actions", "方向控制操作")}>
        <Button variant="outline">
          {dir === "rtl" ? "السابق" : <StoryText en="Previous" zh="上一步" />}
        </Button>
        <Button variant="outline">
          {dir === "rtl" ? "التالي" : <StoryText en="Next" zh="下一步" />}
        </Button>
      </ButtonGroup>
    </div>
  );
}

const meta = {
  title: "UI/Direction",
  component: DirectionProvider,
  tags: ["autodocs"],
  args: {
    direction: "rtl",
    children: null,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof DirectionProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const RTL: Story = {
  render: () => (
    <DirectionProvider direction="rtl">
      <DirectionPreview dir="rtl" />
    </DirectionProvider>
  ),
};

export const LTR: Story = {
  render: () => (
    <DirectionProvider direction="ltr">
      <DirectionPreview dir="ltr" />
    </DirectionProvider>
  ),
};
