import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const meta = {
  title: "UI/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const triggerClassName = "text-foreground/80 data-active:text-foreground";

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="account" className="max-w-md">
      <TabsList>
        <TabsTrigger value="account" className={triggerClassName}>
          Account
        </TabsTrigger>
        <TabsTrigger value="password" className={triggerClassName}>
          Password
        </TabsTrigger>
        <TabsTrigger value="notifications" className={triggerClassName}>
          Notifications
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="rounded-lg border p-4">
        Manage your workspace display name, handle, and public avatar.
      </TabsContent>
      <TabsContent value="password" className="rounded-lg border p-4">
        Rotate your signing keys and update two-factor recovery codes.
      </TabsContent>
      <TabsContent value="notifications" className="rounded-lg border p-4">
        Choose which registry release events trigger email summaries.
      </TabsContent>
    </Tabs>
  ),
};

export const LineVariant: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="max-w-md">
      <TabsList variant="line">
        <TabsTrigger value="overview" className={triggerClassName}>
          Overview
        </TabsTrigger>
        <TabsTrigger value="tokens" className={triggerClassName}>
          Tokens
        </TabsTrigger>
        <TabsTrigger value="changelog" className={triggerClassName}>
          Changelog
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="pt-3">
        Line-variant tabs pair a subtle underline indicator with transparent triggers.
      </TabsContent>
      <TabsContent value="tokens" className="pt-3">
        Design tokens map directly to CSS custom properties in globals.css.
      </TabsContent>
      <TabsContent value="changelog" className="pt-3">
        All 63 base-nova UI components follow Storybook 10 CSF3 conventions.
      </TabsContent>
    </Tabs>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="general" orientation="vertical" className="max-w-lg">
      <TabsList className="w-36">
        <TabsTrigger value="general" className={triggerClassName}>
          General
        </TabsTrigger>
        <TabsTrigger value="appearance" className={triggerClassName}>
          Appearance
        </TabsTrigger>
        <TabsTrigger value="security" className={triggerClassName}>
          Security
        </TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="rounded-lg border p-4">
        Configure project metadata, default locale, and workspace region.
      </TabsContent>
      <TabsContent value="appearance" className="rounded-lg border p-4">
        Switch between light and dark palettes and adjust border radius.
      </TabsContent>
      <TabsContent value="security" className="rounded-lg border p-4">
        Review active sessions and configure SAML single sign-on.
      </TabsContent>
    </Tabs>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Tabs defaultValue="preview" className="max-w-md">
      <TabsList>
        <TabsTrigger value="preview" className={triggerClassName}>
          Preview
        </TabsTrigger>
        <TabsTrigger value="code" className={triggerClassName}>
          Code
        </TabsTrigger>
      </TabsList>
      <TabsContent value="preview" className="rounded-lg border p-4">
        Rendered component preview surface.
      </TabsContent>
      <TabsContent value="code" className="rounded-lg border p-4">
        Source snippet for copying into your registry app.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const previewTab = canvas.getByRole("tab", { name: "Preview" });
    const codeTab = canvas.getByRole("tab", { name: "Code" });

    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByText("Rendered component preview surface.")).toBeVisible();

    await userEvent.click(codeTab);

    await waitFor(
      async () => {
        await expect(codeTab).toHaveAttribute("aria-selected", "true");
        const panel = canvas.getByRole("tabpanel");
        await expect(panel).toHaveTextContent("Source snippet for copying into your registry app.");
        await expect(getComputedStyle(panel).opacity).toBe("1");
        const activePanels = canvasElement.querySelectorAll('[data-slot="tabs-content"]');
        for (const node of activePanels) {
          if (node !== panel) {
            await expect(getComputedStyle(node).opacity).toBe("0");
          }
        }
      },
      { timeout: 3000 },
    );
  },
};
