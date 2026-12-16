import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FolderIcon, FileTextIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tree, type TreeNodeData } from "@/components/ui/tree";
import { useStoryLocale } from "../story-i18n";

function requireElement(el: Element | null, label = "element"): HTMLElement {
  if (!(el instanceof HTMLElement)) {
    throw new Error(`Expected ${label} to be an HTMLElement`);
  }

  return el;
}

function buildPermissionTree(text: (en: string, zh: string) => string): TreeNodeData[] {
  return [
    {
      id: "system",
      label: text("System Administration", "系统管理"),
      icon: <ShieldCheckIcon />,
      children: [
        {
          id: "users",
          label: text("User Management", "用户管理"),
          icon: <UsersIcon />,
          children: [
            {
              id: "users:read",
              label: text("View Users", "查看用户"),
              description: text("Read user directory", "读取用户目录"),
            },
            {
              id: "users:write",
              label: text("Edit Users", "编辑用户"),
              description: text("Create and modify users", "创建和修改用户"),
            },
            {
              id: "users:delete",
              label: text("Delete Users", "删除用户"),
              description: text("Permanent removal", "永久移除"),
              disabled: true,
            },
          ],
        },
        {
          id: "roles",
          label: text("Role Policies", "角色策略"),
          badge: <Badge variant="secondary">RBAC</Badge>,
          children: [
            { id: "roles:read", label: text("View Roles", "查看角色") },
            { id: "roles:assign", label: text("Assign Permissions", "分配权限") },
          ],
        },
      ],
    },
    {
      id: "content",
      label: text("Content & Media", "内容与媒体"),
      icon: <FolderIcon />,
      children: [
        {
          id: "articles:publish",
          label: text("Publish Articles", "发布文章"),
          icon: <FileTextIcon />,
        },
        { id: "assets:upload", label: text("Upload Assets", "上传资源"), icon: <FileTextIcon /> },
      ],
    },
  ];
}

const PERMISSION_TREE: TreeNodeData[] = buildPermissionTree((en) => en);

function usePermissionTree(): TreeNodeData[] {
  const { text } = useStoryLocale();

  return React.useMemo(() => buildPermissionTree(text), [text]);
}

const meta = {
  title: "UI/Tree",
  component: Tree,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Tree>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    data: PERMISSION_TREE,
    defaultExpandAll: true,
    defaultSelectedKeys: ["roles:read"],
    "aria-label": "Permissions tree",
  },
  render: function DefaultTree(args) {
    const { text } = useStoryLocale();
    const localizedTree = usePermissionTree();

    const data = args.data === PERMISSION_TREE ? localizedTree : args.data;

    const ariaLabel =
      args["aria-label"] === "Permissions tree"
        ? text("Permissions tree", "权限树")
        : args["aria-label"];

    return (
      <div className="max-w-md rounded-xl border border-border bg-card p-3">
        <Tree {...args} data={data} aria-label={ariaLabel} />
      </div>
    );
  },
};

function CheckableCascadeDemo() {
  const { text } = useStoryLocale();
  const localizedTree = usePermissionTree();
  const [checked, setChecked] = React.useState<string[]>(["roles:read"]);
  const [halfChecked, setHalfChecked] = React.useState<string[]>(["system", "roles"]);

  return (
    <div className="max-w-md space-y-3 rounded-xl border border-border bg-card p-4">
      <Tree
        data={localizedTree}
        checkable
        defaultExpandAll
        selectionMode="none"
        checkedKeys={checked}
        onCheckedKeysChange={(keys, info) => {
          setChecked(keys);
          setHalfChecked(info.halfCheckedKeys);
        }}
        aria-label={text("Cascade permissions tree", "级联权限树")}
      />
      <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <div>
          {text("Checked: ", "已勾选：")}
          {checked.join(", ") || text("none", "无")}
        </div>
        <div>
          {text("Half-checked: ", "半选：")}
          {halfChecked.join(", ") || text("none", "无")}
        </div>
      </div>
    </div>
  );
}

export const CheckableCascade: Story = {
  args: { data: PERMISSION_TREE },
  render: () => <CheckableCascadeDemo />,
};

export const CheckStrictly: Story = {
  args: {
    data: PERMISSION_TREE,
    checkable: true,
    checkStrictly: true,
    defaultExpandAll: true,
    defaultCheckedKeys: ["roles"],
    selectionMode: "none",
    "aria-label": "Strict independent check tree",
  },
  render: function CheckStrictlyTree(args) {
    const { text } = useStoryLocale();
    const localizedTree = usePermissionTree();

    const data = args.data === PERMISSION_TREE ? localizedTree : args.data;

    const ariaLabel =
      args["aria-label"] === "Strict independent check tree"
        ? text("Strict independent check tree", "严格独立勾选树")
        : args["aria-label"];

    return (
      <div className="max-w-md rounded-xl border border-border bg-card p-3">
        <Tree {...args} data={data} aria-label={ariaLabel} />
      </div>
    );
  },
};

function SearchableDemo() {
  const { text } = useStoryLocale();
  const localizedTree = usePermissionTree();
  const [query, setQuery] = React.useState(() => text("Role", "角色"));

  return (
    <div className="max-w-md space-y-3 rounded-xl border border-border bg-card p-4">
      <Input
        aria-label={text("Search permissions", "搜索权限")}
        placeholder={text("Filter tree nodes...", "筛选树节点...")}
        value={query}
        onValueChange={setQuery}
        clearable
        onClear={() => setQuery("")}
      />
      <Tree
        data={localizedTree}
        searchQuery={query}
        checkable
        selectionMode="none"
        aria-label={text("Filtered tree", "筛选结果树")}
      />
    </div>
  );
}

export const Searchable: Story = {
  args: { data: PERMISSION_TREE },
  render: () => <SearchableDemo />,
};

export const Interactive: Story = {
  args: { data: PERMISSION_TREE },
  render: () => <CheckableCascadeDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tree = canvas.getByRole("tree", { name: "Cascade permissions tree" });

    // Verify initial cascade state: "roles" has half-checked ("mixed"), "roles:read" is checked ("true")
    const rolesItem = requireElement(
      within(tree).getByText("Role Policies").closest("[role='treeitem']"),
      "Role Policies treeitem",
    );

    const rolesReadItem = requireElement(
      within(tree).getByText("View Roles").closest("[role='treeitem']"),
      "View Roles treeitem",
    );

    await expect(rolesItem).toHaveAttribute("aria-checked", "mixed");
    await expect(rolesReadItem).toHaveAttribute("aria-checked", "true");

    // Focus View Roles and navigate down with keyboard to Assign Permissions, then Space to check
    rolesReadItem.focus();
    await userEvent.keyboard("{ArrowDown}");

    const assignItem = requireElement(
      within(tree).getByText("Assign Permissions").closest("[role='treeitem']"),
      "Assign Permissions treeitem",
    );

    await expect(assignItem).toHaveFocus();

    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(assignItem).toHaveAttribute("aria-checked", "true");
      await expect(rolesItem).toHaveAttribute("aria-checked", "true");
    });

    // ArrowUp back to Role Policies, ArrowLeft collapses it
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(rolesItem).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(async () => {
      await expect(rolesItem).toHaveAttribute("aria-expanded", "false");
    });
  },
};
