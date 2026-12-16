import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ProDescriptions, type ProDescriptionItem } from "@/components/cms/pro-descriptions";
import { ProModal, useModal } from "@/components/cms/pro-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StoryText, useStoryLocale } from "../story-i18n";

interface ServiceDetail {
  id: string;
  name: string;
  status: "healthy" | "degraded" | "offline";
  owner: {
    name: string;
    email: string;
  };
  endpoint: string;
  notes?: string;
  tags: string[];
  updatedAt: string;
}

function getSampleService(isZh: boolean): ServiceDetail {
  return {
    id: "srv_prod_0912",
    name: isZh ? "注册表边缘网关" : "Registry Edge Gateway",
    status: "healthy",
    owner: {
      name: "Elena Vance",
      email: "elena@jolio.dev",
    },
    endpoint: "https://registry.jolio.jsonlee12138.com/r",
    notes: undefined,
    tags: ["edge", "react-19", "cdn"],
    updatedAt: "2026-12-15 17:40:00",
  };
}

const SAMPLE_SERVICE = getSampleService(false);

function getServiceItems(isZh: boolean): ProDescriptionItem<ServiceDetail>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: t("Service ID", "服务 ID"), dataIndex: "id", copyable: true },
    { label: t("Display Name", "显示名称"), dataIndex: "name" },
    {
      label: t("Health Status", "健康状态"),
      dataIndex: "status",
      valueEnum: {
        healthy: { label: t("Healthy", "健康"), variant: "default" },
        degraded: { label: t("Degraded", "降级"), variant: "secondary" },
        offline: { label: t("Offline", "离线"), variant: "destructive" },
      },
    },
    { label: t("Owner", "负责人"), dataIndex: "owner.name" },
    { label: t("Contact Email", "联系邮箱"), dataIndex: "owner.email", copyable: true },
    { label: t("Last Updated", "最后更新"), dataIndex: "updatedAt" },
    { label: t("Endpoint URL", "端点 URL"), dataIndex: "endpoint", span: 2, copyable: true },
    {
      label: t("Tags", "标签"),
      dataIndex: "tags",
      render: (_val, row) => (
        <div className="flex flex-wrap gap-1.5">
          {row.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      ),
    },
    { label: t("Maintenance Notes", "维护备注"), dataIndex: "notes" },
  ];
}

const SERVICE_ITEMS = getServiceItems(false);

const meta = {
  title: "CMS/ProDescriptions",
  component: ProDescriptions<ServiceDetail>,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ProDescriptions<ServiceDetail>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Bordered: Story = {
  args: {
    title: "Service Deployment Summary",
    description: "Read-only metadata inspector with click-to-copy fields.",
    data: SAMPLE_SERVICE,
    items: SERVICE_ITEMS,
    columns: 2,
    variant: "bordered",
  },
  render: function BorderedStory(args) {
    const { isZh } = useStoryLocale();
    const localizedData = args.data === SAMPLE_SERVICE ? getSampleService(isZh) : args.data;
    const localizedItems = args.items === SERVICE_ITEMS ? getServiceItems(isZh) : args.items;

    return (
      <div className="max-w-3xl">
        <ProDescriptions
          {...args}
          title={isZh && args.title === "Service Deployment Summary" ? "服务部署摘要" : args.title}
          description={
            isZh && args.description === "Read-only metadata inspector with click-to-copy fields."
              ? "只读元数据检查器，支持点击复制字段。"
              : args.description
          }
          data={localizedData}
          items={localizedItems}
        />
      </div>
    );
  },
};

export const PlainVertical: Story = {
  args: {
    title: "Compact Plain Layout",
    data: SAMPLE_SERVICE,
    items: SERVICE_ITEMS.slice(0, 6),
    columns: 3,
    variant: "plain",
    layout: "vertical",
    size: "sm",
  },
  render: function PlainVerticalStory(args) {
    const { isZh } = useStoryLocale();
    const localizedData = args.data === SAMPLE_SERVICE ? getSampleService(isZh) : args.data;
    const localizedItems = isZh ? getServiceItems(true).slice(0, 6) : args.items;

    return (
      <div className="max-w-3xl rounded-xl border border-border bg-card p-4">
        <ProDescriptions
          {...args}
          title={isZh && args.title === "Compact Plain Layout" ? "紧凑纯文本布局" : args.title}
          data={localizedData}
          items={localizedItems}
        />
      </div>
    );
  },
};

export const LoadingState: Story = {
  args: {
    title: "Fetching Details",
    loading: true,
    columns: 2,
    items: SERVICE_ITEMS,
  },
  render: function LoadingStateStory(args) {
    const { isZh } = useStoryLocale();
    const localizedItems = args.items === SERVICE_ITEMS ? getServiceItems(isZh) : args.items;

    return (
      <div className="max-w-3xl">
        <ProDescriptions
          {...args}
          title={isZh && args.title === "Fetching Details" ? "正在获取详情" : args.title}
          items={localizedItems}
        />
      </div>
    );
  },
};

function DrawerInspectorDemo() {
  const { isZh, text } = useStoryLocale();
  const modal = useModal<ServiceDetail>();
  const sampleService = getSampleService(isZh);
  const serviceItems = getServiceItems(isZh);

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          void modal.openModal({
            title: sampleService.name,
            description: text("Inspecting live deployment configuration", "正在查看实时部署配置"),
            data: sampleService,
          })
        }
      >
        <StoryText en="Inspect in Sheet Drawer" zh="在抽屉中查看" />
      </Button>

      <ProModal<ServiceDetail> {...modal.modalProps} variant="sheet" size="lg" footer={null}>
        <div className="py-2">
          <ProDescriptions<ServiceDetail>
            data={modal.data}
            items={serviceItems}
            columns={1}
            variant="bordered"
            size="sm"
          />
        </div>
      </ProModal>
    </div>
  );
}

export const InSheetDrawer: Story = {
  args: {
    items: SERVICE_ITEMS,
  },
  render: () => <DrawerInspectorDemo />,
};

export const Interactive: Story = {
  args: {
    data: SAMPLE_SERVICE,
    items: SERVICE_ITEMS,
  },
  render: function InteractiveStory() {
    const { isZh, text } = useStoryLocale();

    return (
      <div className="max-w-3xl">
        <ProDescriptions
          title={text("Interactive Inspector", "交互式检查器")}
          data={getSampleService(isZh)}
          items={getServiceItems(isZh)}
          columns={2}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 1. Enum badge & empty placeholder rendered
    await expect(canvas.getByText("Healthy")).toBeVisible();
    await expect(canvas.getByText("—")).toBeVisible();

    // 2. Click-to-copy triggers transient "Copied" feedback
    const copyIdButton = canvas.getByRole("button", { name: "srv_prod_0912" });
    await userEvent.click(copyIdButton);
    await waitFor(() => {
      expect(within(copyIdButton).getByText("Copied")).toBeVisible();
    });
  },
};
