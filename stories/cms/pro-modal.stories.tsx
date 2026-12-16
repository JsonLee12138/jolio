import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";
import { ConfirmDialog, ProModal, useConfirm, useModal } from "@/components/cms/pro-modal";
import {
  fieldMeta,
  type FieldsUI,
  SchemaFormRenderer,
  useSchemaForm,
} from "@/components/cms/schema-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StoryText, useStoryLocale } from "../story-i18n";

interface MemberPayload {
  id: string;
  name: string;
  role: string;
}

const meta = {
  title: "CMS/ProModal",
  component: ProModal<MemberPayload>,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          "Pure modal/drawer container supporting `dialog` and `sheet` variants, pinned header/footer with independent body scrolling, async `onConfirm(close, data)` loading lock, `destroyOnClose`, and `onAfterClose` exit callback.\n\n**Companion hooks ([useModal & useConfirm](?path=/docs/hooks-usemodal-useconfirm--docs)):** configure `beforeOpen`, `afterOpen`, and `afterClose` via `useModal<TData>(options)` and spread `{...modal.modalProps}` onto `<ProModal>` rather than coupling `onOpen` or `form` props directly. Pairs cleanly with [CMS/SchemaForm](?path=/docs/cms-schemaform--docs) ([useSchemaForm](?path=/docs/hooks-useschemaform--docs)).",
      },
    },
  },
} satisfies Meta<typeof ProModal<MemberPayload>>;

export default meta;

type Story = StoryObj<typeof meta>;

function DialogModeDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const modal = useModal<MemberPayload>();
  const [name, setName] = React.useState("");
  const [savedText, setSavedText] = React.useState(text("None", "无"));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          onClick={() => {
            const payload: MemberPayload = {
              id: "USR-42",
              name: "Elena Vance",
              role: text("Maintainer", "维护者"),
            };

            setName(payload.name);
            void modal.openModal({
              title: text("Edit Member", "编辑成员"),
              description: text(`Updating record ${payload.id}`, `正在更新记录 ${payload.id}`),
              data: payload,
            });
          }}
        >
          <StoryText en="Open Edit Dialog" zh="打开编辑弹窗" />
        </Button>
        <span className="text-xs text-muted-foreground">
          <StoryText en="Last saved:" zh="上次保存：" /> {savedText}
        </span>
      </div>

      <ProModal<MemberPayload>
        {...modal.modalProps}
        size="sm"
        confirmText={text("Save Member", "保存成员")}
        onConfirm={async (close, data) => {
          await new Promise((resolve) => setTimeout(resolve, 180));
          setSavedText(`${data?.id}: ${name}`);
          close();
        }}
      >
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <Label htmlFor="pro-modal-member-name">
              <StoryText en="Member Name" zh="成员姓名" />
            </Label>
            <Input id="pro-modal-member-name" value={name} onValueChange={setName} />
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              <StoryText en="Role:" zh="角色：" />
            </span>
            <Badge variant="secondary">{modal.data?.role}</Badge>
          </div>
        </div>
      </ProModal>
    </div>
  );
}

function DialogModeDemo() {
  const { locale, isZh } = useStoryLocale();

  return <DialogModeDemoInner key={locale} isZh={isZh} />;
}

export const DialogMode: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => <DialogModeDemo />,
};

function SheetDrawerDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const modal = useModal<MemberPayload>();
  const [notes, setNotes] = React.useState(text("Core registry reviewer", "核心注册表审核人"));

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          void modal.openModal({
            title: text("Inspector Drawer", "详情抽屉"),
            description: text(
              "Side sheet presentation for detailed multi-field editing",
              "用于多字段精细编辑的侧边抽屉展示",
            ),
            data: { id: "USR-88", name: "Marcus Chen", role: text("Reviewer", "审核人") },
          })
        }
      >
        <StoryText en="Open Right Sheet" zh="打开右侧抽屉" />
      </Button>

      <ProModal<MemberPayload>
        {...modal.modalProps}
        variant="sheet"
        size="md"
        confirmText={text("Apply", "应用")}
        onConfirm={async (close) => {
          await new Promise((resolve) => setTimeout(resolve, 120));
          close();
        }}
      >
        <div className="space-y-3 py-2 text-sm">
          <div>
            <span className="text-muted-foreground">
              <StoryText en="Account:" zh="账号：" />
            </span>{" "}
            <span className="font-medium text-foreground">{modal.data?.name}</span>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sheet-notes">
              <StoryText en="Reviewer Notes" zh="审核备注" />
            </Label>
            <Input id="sheet-notes" value={notes} onValueChange={setNotes} />
          </div>
        </div>
      </ProModal>
    </div>
  );
}

function SheetDrawerDemo() {
  const { locale, isZh } = useStoryLocale();

  return <SheetDrawerDemoInner key={locale} isZh={isZh} />;
}

export const SheetDrawerMode: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => <SheetDrawerDemo />,
};

function AsyncGuardDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const [allowed, setAllowed] = React.useState(false);

  const [status, setStatus] = React.useState(
    text("Blocked until guard passes", "已拦截，直到前置校验通过"),
  );

  const modal = useModal<void>({
    beforeOpen: async () => {
      if (!allowed) {
        setStatus(text("Opening blocked by beforeOpen check", "打开已被 beforeOpen 校验拦截"));
        throw new Error(text("Permission denied", "权限不足"));
      }

      setStatus(text("Pre-open check passed", "前置校验通过"));
    },
  });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="outline" onClick={() => setAllowed((prev) => !prev)}>
        <StoryText en="Guard:" zh="拦截开关：" />{" "}
        {allowed ? text("Allow", "放行") : text("Block", "拦截")}
      </Button>
      <Button
        type="button"
        onClick={() => {
          void modal
            .openModal({
              title: text("Protected Operation", "受保护的操作"),
              description: text("beforeOpen succeeded.", "beforeOpen 校验成功。"),
            })
            .catch(() => undefined);
        }}
      >
        <StoryText en="Attempt Open" zh="尝试打开" />
      </Button>
      <span className="text-xs text-muted-foreground">{status}</span>

      <ProModal {...modal.modalProps} onConfirm={(close) => close()}>
        <p className="text-sm text-muted-foreground">
          <StoryText en="Protected modal content unlocked." zh="受保护的弹窗内容已解锁。" />
        </p>
      </ProModal>
    </div>
  );
}

function AsyncGuardDemo() {
  const { locale, isZh } = useStoryLocale();

  return <AsyncGuardDemoInner key={locale} isZh={isZh} />;
}

export const AsyncConfirmAndGuard: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => <AsyncGuardDemo />,
};

function ConfirmDialogStoryDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const { confirm, confirmProps } = useConfirm();
  const [result, setResult] = React.useState(text("Idle", "空闲"));

  return (
    <div className="flex items-center gap-3">
      <Button
        type="button"
        variant="destructive"
        onClick={() =>
          confirm({
            title: text("Delete release artifact?", "删除发布产物？"),
            description: text(
              "This permanently removes the archived snapshot and cannot be undone.",
              "此操作将永久移除已归档的快照且无法撤销。",
            ),
            confirmText: text("Delete Snapshot", "删除快照"),
            variant: "destructive",
            onConfirm: async () => {
              await new Promise((resolve) => setTimeout(resolve, 150));
              setResult(text("Snapshot deleted", "快照已删除"));
            },
          })
        }
      >
        <StoryText en="Delete Snapshot" zh="删除快照" />
      </Button>
      <span className="text-xs text-muted-foreground">
        <StoryText en="Status:" zh="状态：" /> {result}
      </span>
      <ConfirmDialog {...confirmProps} />
    </div>
  );
}

function ConfirmDialogStoryDemo() {
  const { locale, isZh } = useStoryLocale();

  return <ConfirmDialogStoryDemoInner key={locale} isZh={isZh} />;
}

export const ConfirmDialogDemo: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => <ConfirmDialogStoryDemo />,
};

function LongScrollDemo() {
  const { text } = useStoryLocale();
  const modal = useModal<void>();

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          void modal.openModal({
            title: text("Scrollable Specification Review", "可滚动规范评审"),
            description: text(
              "Header and footer remain pinned while only the body scrolls.",
              "页眉和页脚保持固定，仅内容区域滚动。",
            ),
          })
        }
      >
        <StoryText en="Open Long Scroll Dialog" zh="打开长滚动弹窗" />
      </Button>

      <ProModal {...modal.modalProps} size="md" confirmText={text("Acknowledge", "已知晓")}>
        <div className="space-y-3 text-sm text-muted-foreground">
          {Array.from({ length: 24 }, (_, idx) => (
            <div key={idx} className="rounded-lg border border-border/70 bg-muted/20 p-3">
              <div className="font-medium text-foreground">
                <StoryText
                  en={`Section ${idx + 1}: Policy Clause`}
                  zh={`第 ${idx + 1} 节：合规条款`}
                />
              </div>
              <p className="mt-1 text-xs">
                <StoryText
                  en="Detailed compliance rule validating header and footer viewport pinning inside scrollable modal containers."
                  zh="用于验证可滚动弹窗容器内页眉和页脚在视口中保持固定的详细合规规则。"
                />
              </p>
            </div>
          ))}
        </div>
      </ProModal>
    </div>
  );
}

export const LongContentScroll: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => <LongScrollDemo />,
};

function createModalMemberSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    title: z
      .string()
      .min(2, t("Title must be at least 2 characters", "标题至少需要 2 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Record Title", "记录标题"),
          placeholder: t("Workspace release note", "工作区发布说明"),
        }),
      ),
    email: z
      .string()
      .email(t("Enter a valid contact email", "请输入有效的联系邮箱"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Contact Email", "联系邮箱"),
          placeholder: "owner@jolio.dev",
        }),
      ),
    role: z.enum(["Maintainer", "Reviewer", "Viewer"]).default("Reviewer"),
  });
}

type ModalMemberValues = z.infer<ReturnType<typeof createModalMemberSchema>>;

function getModalMemberFieldsUI(isZh: boolean): FieldsUI<ModalMemberValues> {
  return {
    role: {
      label: isZh ? "团队角色" : "Team Role",
      options: isZh
        ? [
            { label: "维护者", value: "Maintainer" },
            { label: "审核人", value: "Reviewer" },
            { label: "访客", value: "Viewer" },
          ]
        : undefined,
    },
  };
}

interface ModalRecordRow extends ModalMemberValues {
  id: string;
}

function WithSchemaFormDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const [savedRecord, setSavedRecord] = React.useState<ModalRecordRow | null>(null);
  const [resetCount, setResetCount] = React.useState(0);
  const editingIdRef = React.useRef<string | null>(null);
  const schema = React.useMemo(() => createModalMemberSchema(isZh), [isZh]);
  const fieldsUI = React.useMemo(() => getModalMemberFieldsUI(isZh), [isZh]);

  const form = useSchemaForm({
    schema,
    fieldsUI,
    onSubmit: async (values) => {
      await new Promise((resolve) => setTimeout(resolve, 60));
      setSavedRecord({
        id: editingIdRef.current ?? "REC-NEW",
        ...values,
      });
    },
  });

  const modal = useModal<ModalRecordRow>({
    beforeOpen: (opts) => {
      editingIdRef.current = opts?.data?.id ?? null;

      if (opts?.data) {
        form.reset({
          title: opts.data.title,
          email: opts.data.email,
          role: opts.data.role,
        });
      } else {
        form.reset();
      }
    },
    afterClose: () => {
      editingIdRef.current = null;
      form.reset();
      setResetCount((c) => c + 1);
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            void modal.openModal({
              title: text(
                "Edit Entry (Hydrated via beforeOpen)",
                "编辑条目（通过 beforeOpen 预填充）",
              ),
              data: {
                id: "REC-42",
                title: text("Existing Record", "已有记录"),
                email: "elena@jolio.dev",
                role: "Maintainer",
              },
            })
          }
        >
          <StoryText en="Open Hydrated Edit" zh="打开预填充编辑" />
        </Button>
        <Button
          type="button"
          onClick={() =>
            void modal.openModal({
              title: text("Create Entry (Clean Defaults)", "新建条目（重置默认值）"),
            })
          }
        >
          <StoryText en="Open Clean Create" zh="打开空白新建" />
        </Button>
        <span className="text-xs text-muted-foreground">
          <StoryText en="AfterClose resets:" zh="关闭后重置次数：" /> {resetCount}
        </span>
        {savedRecord && (
          <span data-testid="modal-schema-saved" className="text-xs font-medium text-foreground">
            <StoryText en="Saved:" zh="已保存：" /> {savedRecord.id} - {savedRecord.title} (
            {savedRecord.role})
          </span>
        )}
      </div>

      <ProModal<ModalRecordRow>
        {...modal.modalProps}
        destroyOnClose
        confirmText={text("Submit Form", "提交表单")}
        onConfirm={async (close) => {
          const valid = await form.submit();

          if (valid) {
            close();
          }
        }}
      >
        <SchemaFormRenderer form={form} hideFooter />
      </ProModal>
    </div>
  );
}

function WithSchemaFormDemo() {
  const { locale, isZh } = useStoryLocale();

  return <WithSchemaFormDemoInner key={locale} isZh={isZh} />;
}

export const WithSchemaForm: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => <WithSchemaFormDemo />,
};

export const Interactive: Story = {
  args: {
    open: false,
    onClose: () => undefined,
  },
  render: () => (
    <div className="space-y-4">
      <DialogModeDemo />
      <ConfirmDialogStoryDemo />
      <LongScrollDemo />
      <WithSchemaFormDemo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    // 1. Open dialog modal with typed payload & edit name
    await userEvent.click(canvas.getByRole("button", { name: "Open Edit Dialog" }));
    let dialog: HTMLElement;
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(within(dialog).getByText("Edit Member")).toBeVisible();
      },
      { timeout: 3000 },
    );

    const nameInput = within(dialog!).getByLabelText("Member Name");
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Elena Updated");

    await userEvent.click(within(dialog!).getByRole("button", { name: "Save Member" }));
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvas.getByText(/USR-42: Elena Updated/)).toBeVisible();
      },
      { timeout: 3000 },
    );

    // 2. Trigger destructive ConfirmDialog & confirm
    await userEvent.click(canvas.getByRole("button", { name: "Delete Snapshot" }));
    let alertDialog: HTMLElement;
    await waitFor(
      async () => {
        alertDialog = body.getByRole("alertdialog");
        await expect(within(alertDialog).getByText("Delete release artifact?")).toBeVisible();
      },
      { timeout: 3000 },
    );
    await userEvent.click(within(alertDialog!).getByRole("button", { name: "Delete Snapshot" }));

    await waitFor(
      async () => {
        await expect(body.queryByRole("alertdialog")).not.toBeInTheDocument();
        await expect(canvas.getByText("Status: Snapshot deleted")).toBeVisible();
      },
      { timeout: 3000 },
    );

    // 3. Verify Long Scroll Dialog pins Header & Footer while body scrolls
    await userEvent.click(canvas.getByRole("button", { name: "Open Long Scroll Dialog" }));
    let scrollDialog: HTMLElement;
    await waitFor(
      async () => {
        scrollDialog = body.getByRole("dialog");
        await expect(
          within(scrollDialog).getByText("Scrollable Specification Review"),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    const modalBody = scrollDialog!.querySelector('[data-slot="pro-modal-body"]');
    const footerEl = scrollDialog!.querySelector('[data-slot="dialog-footer"]');

    if (!(modalBody instanceof HTMLElement) || !(footerEl instanceof HTMLElement)) {
      throw new Error("Expected ProModal body and dialog footer elements");
    }

    await expect(modalBody.scrollHeight).toBeGreaterThan(modalBody.clientHeight);
    await expect(footerEl.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      canvasElement.ownerDocument.documentElement.clientHeight + 1,
    );

    await userEvent.click(within(scrollDialog!).getByRole("button", { name: "Acknowledge" }));
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // 4. Verify WithSchemaForm: Edit hydration -> submit -> post-exit reset -> Create validation blocks close
    await userEvent.click(canvas.getByRole("button", { name: "Open Hydrated Edit" }));
    let formDialog: HTMLElement;
    await waitFor(
      async () => {
        formDialog = body.getByRole("dialog");
        await expect(within(formDialog).getByLabelText(/Record Title/)).toHaveValue(
          "Existing Record",
        );
      },
      { timeout: 3000 },
    );

    const modalTitleInput = within(formDialog!).getByLabelText(/Record Title/);
    await userEvent.clear(modalTitleInput);
    await userEvent.type(modalTitleInput, "Existing Updated");
    await userEvent.click(within(formDialog!).getByRole("button", { name: "Submit Form" }));

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvas.getByText("AfterClose resets: 1")).toBeVisible();
        await expect(canvas.getByTestId("modal-schema-saved")).toHaveTextContent(
          "Saved: REC-42 - Existing Updated (Maintainer)",
        );
      },
      { timeout: 3000 },
    );

    await userEvent.click(canvas.getByRole("button", { name: "Open Clean Create" }));
    let createDialog: HTMLElement;
    await waitFor(
      async () => {
        createDialog = body.getByRole("dialog");
        await expect(within(createDialog).getByLabelText(/Record Title/)).toHaveValue("");
      },
      { timeout: 3000 },
    );

    // Invalid SchemaForm keeps modal open and shows error
    await userEvent.click(within(createDialog!).getByRole("button", { name: "Submit Form" }));
    await waitFor(
      async () => {
        await expect(
          within(createDialog!).getByText("Title must be at least 2 characters"),
        ).toBeVisible();
        await expect(body.getByRole("dialog")).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(within(createDialog!).getByRole("button", { name: "Cancel" }));
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvas.getByText("AfterClose resets: 2")).toBeVisible();
      },
      { timeout: 3000 },
    );
  },
};
