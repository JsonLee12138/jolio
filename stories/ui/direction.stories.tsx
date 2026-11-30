import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { DirectionProvider, useDirection } from "@/components/ui/direction";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function DirectionPreview({ dir }: { dir: "ltr" | "rtl" }) {
  const activeDirection = useDirection();

  return (
    <div dir={dir} className="w-full max-w-md space-y-4 rounded-lg border p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Active Base UI direction</span>
        <span className="font-mono font-medium text-foreground">{activeDirection}</span>
      </div>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview" className="text-foreground/80 data-active:text-foreground">
            {dir === "rtl" ? "نظرة عامة" : "Overview"}
          </TabsTrigger>
          <TabsTrigger value="tokens" className="text-foreground/80 data-active:text-foreground">
            {dir === "rtl" ? "الرموز" : "Tokens"}
          </TabsTrigger>
          <TabsTrigger value="motion" className="text-foreground/80 data-active:text-foreground">
            {dir === "rtl" ? "الحركة" : "Motion"}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-2 text-sm text-muted-foreground">
          {dir === "rtl"
            ? "يدعم المزوّد محاذاة القراءة والتنقل بلوحة المفاتيح من اليمين إلى اليسار."
            : "DirectionProvider aligns keyboard arrow navigation and layout flow left-to-right."}
        </TabsContent>
        <TabsContent value="tokens" className="pt-2 text-sm text-muted-foreground">
          {dir === "rtl"
            ? "متغيرات الألوان والمسافات الجاهزة."
            : "Semantic color and spacing tokens."}
        </TabsContent>
        <TabsContent value="motion" className="pt-2 text-sm text-muted-foreground">
          {dir === "rtl"
            ? "انتقالات سلسة متوافقة مع الاتجاه."
            : "Direction-aware spring transitions."}
        </TabsContent>
      </Tabs>
      <ButtonGroup aria-label="Directional actions">
        <Button variant="outline">{dir === "rtl" ? "السابق" : "Previous"}</Button>
        <Button variant="outline">{dir === "rtl" ? "التالي" : "Next"}</Button>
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
