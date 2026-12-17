import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Building2Icon, FolderTreeIcon, ShieldIcon } from "lucide-react";
import { TreeSelect } from "@/components/cms/tree-select";
import type { TreeNodeData } from "@/components/ui/tree";
import { StoryText, useStoryLocale } from "../story-i18n";

function requireElement(el: Element | null, label = "element"): HTMLElement {
  if (!(el instanceof HTMLElement)) {
    throw new Error(`Expected ${label} to be an HTMLElement`);
  }

  return el;
}

function getDepartmentTree(isZh: boolean): TreeNodeData[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      id: "hq",
      label: t("Headquarters", "总部"),
      icon: <Building2Icon />,
      selectable: false,
      children: [
        {
          id: "eng",
          label: t("Engineering", "研发部"),
          icon: <FolderTreeIcon />,
          children: [
            { id: "eng-fe", label: t("Frontend Platform", "前端平台") },
            { id: "eng-be", label: t("Core Infrastructure", "核心基础设施") },
            { id: "eng-ai", label: t("AI Systems", "AI 系统") },
          ],
        },
        {
          id: "product",
          label: t("Product & Design", "产品与设计"),
          children: [
            { id: "design-sys", label: t("Design System", "设计系统") },
            { id: "ux-research", label: t("UX Research", "UX 研究") },
          ],
        },
      ],
    },
    {
      id: "security",
      label: t("Security & Compliance", "安全与合规"),
      icon: <ShieldIcon />,
      children: [
        { id: "sec-audit", label: t("Audit Logging", "审计日志") },
        { id: "sec-rbac", label: t("RBAC Governance", "RBAC 权限治理") },
      ],
    },
  ];
}

const DEPARTMENT_TREE = getDepartmentTree(false);

const meta = {
  title: "CMS/TreeSelect",
  component: TreeSelect,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          'Hierarchical single/multi-select built on [UI/Popover](?path=/docs/ui-popover--docs), [UI/Tree](?path=/docs/ui-tree--docs), removable [UI/Tag](?path=/docs/ui-tag--docs) pills (hover-overlay delete matching [UI/Combobox](?path=/docs/ui-combobox--docs)), and [UI/Button](?path=/docs/ui-button--docs) (`variant="plain"`) hover/focus clear swap.',
      },
    },
  },
} satisfies Meta<typeof TreeSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SingleSelect: Story = {
  args: {
    data: DEPARTMENT_TREE,
    defaultValue: "eng-fe",
    placeholder: "Select department...",
    "aria-label": "Department selector",
  },
  render: function SingleSelectStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <div className="max-w-xs">
        <TreeSelect
          {...args}
          data={args.data === DEPARTMENT_TREE ? getDepartmentTree(isZh) : args.data}
          placeholder={
            isZh && args.placeholder === "Select department..." ? "选择部门..." : args.placeholder
          }
          aria-label={
            isZh && args["aria-label"] === "Department selector" ? "部门选择器" : args["aria-label"]
          }
        />
      </div>
    );
  },
};

function MultiplePermissionsDemo() {
  const { isZh, text } = useStoryLocale();
  const [value, setValue] = React.useState<string[]>(["eng-fe", "design-sys"]);

  return (
    <div className="max-w-sm space-y-2">
      <TreeSelect
        data={getDepartmentTree(isZh)}
        multiple
        value={value}
        onChange={(next) => setValue(Array.isArray(next) ? next : [])}
        placeholder={text("Assign departments...", "分配部门...")}
        aria-label={text("Multiple departments selector", "多选部门选择器")}
      />
      <p className="text-xs text-muted-foreground">
        <StoryText en="Selected keys:" zh="已选键值：" /> {value.join(", ") || text("none", "无")}
      </p>
    </div>
  );
}

export const MultiplePermissions: Story = {
  args: { data: DEPARTMENT_TREE },
  render: () => <MultiplePermissionsDemo />,
};

export const SearchableWithPath: Story = {
  args: {
    data: DEPARTMENT_TREE,
    defaultValue: "sec-rbac",
    showPath: true,
    searchable: true,
    placeholder: "Choose team...",
    "aria-label": "Team path selector",
  },
  render: function SearchableWithPathStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <div className="max-w-sm">
        <TreeSelect
          {...args}
          data={args.data === DEPARTMENT_TREE ? getDepartmentTree(isZh) : args.data}
          placeholder={
            isZh && args.placeholder === "Choose team..." ? "选择团队..." : args.placeholder
          }
          aria-label={
            isZh && args["aria-label"] === "Team path selector"
              ? "团队路径选择器"
              : args["aria-label"]
          }
        />
      </div>
    );
  },
};

export const Interactive: Story = {
  args: { data: DEPARTMENT_TREE },
  render: function InteractiveStory() {
    const { isZh, text } = useStoryLocale();

    return (
      <div className="space-y-6">
        <div className="max-w-xs" data-testid="tree-select-single-demo">
          <TreeSelect
            data={getDepartmentTree(isZh)}
            showPath
            placeholder={text("Select team...", "选择团队...")}
            aria-label={text("Interactive tree select", "交互式树形选择器")}
          />
        </div>
        <div data-testid="tree-select-multi-demo">
          <MultiplePermissionsDemo />
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const singleScope = within(canvas.getByTestId("tree-select-single-demo"));
    const trigger = singleScope.getByRole("combobox", { name: "Interactive tree select" });
    await expect(window.getComputedStyle(trigger, "::before").content).toBe("none");
    await userEvent.click(trigger);

    let dialog: HTMLElement;
    await waitFor(async () => {
      dialog = body.getByRole("dialog");
      await expect(dialog).toBeVisible();
    });

    const searchInput = within(dialog!).getByPlaceholderText("Search...");
    await userEvent.type(searchInput, "RBAC");

    const optionText = await within(dialog!).findByText(/Governance/);
    await userEvent.click(optionText);

    await waitFor(() => {
      expect(trigger).toHaveTextContent("Security & Compliance / RBAC Governance");
    });

    const clearBtn = singleScope.getByRole("button", { name: "Clear selection" });

    const chevron = requireElement(
      trigger.querySelector('[data-slot="tree-select-chevron"]'),
      "tree-select-chevron",
    );

    await expect(chevron).not.toBeNull();
    // At rest (not hovered/focused), chevron is visible and clear button is hidden in same rightmost slot
    await expect(chevron).toBeVisible();
    await expect(clearBtn).not.toBeVisible();

    await userEvent.hover(trigger);
    await waitFor(async () => {
      await expect(clearBtn).toBeVisible();
      await expect(chevron).not.toBeVisible();
    });

    await userEvent.click(clearBtn);
    await userEvent.unhover(trigger);
    await waitFor(() => {
      expect(trigger).toHaveTextContent("Select team...");
    });

    // Multi-select removable Tag hover-to-delete without opening popover
    const multiContainer = canvas.getByTestId("tree-select-multi-demo");
    const multiScope = within(multiContainer);

    const removeFrontendBtn = requireElement(
      multiContainer.querySelector('button[aria-label="Remove Frontend Platform"]'),
      "Remove Frontend Platform button",
    );

    await expect(removeFrontendBtn).not.toBeNull();
    await expect(removeFrontendBtn).not.toBeVisible();

    const frontendTag = requireElement(
      removeFrontendBtn.closest('[data-slot="tag"]'),
      "Frontend Platform tag",
    );

    const widthBefore = frontendTag.getBoundingClientRect().width;
    await userEvent.hover(frontendTag);
    await waitFor(async () => {
      await expect(
        multiScope.getByRole("button", { name: "Remove Frontend Platform" }),
      ).toBeVisible();
    });
    await expect(frontendTag.getBoundingClientRect().width).toBe(widthBefore);

    await userEvent.click(multiScope.getByRole("button", { name: "Remove Frontend Platform" }));
    await waitFor(() => {
      expect(multiContainer).toHaveTextContent("Selected keys: design-sys");
      expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};
