import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const meta = {
  title: "UI/Input",
  component: Input,
  tags: ["autodocs"],
  args: {
    type: "text",
    placeholder: "Enter value...",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    type: "email",
    placeholder: "you@example.com",
  },
  render: (args) => (
    <div className="w-full max-w-xs space-y-1.5">
      <Label htmlFor="input-default">Email address</Label>
      <Input id="input-default" {...args} />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="input-filled">Workspace name</Label>
        <Input id="input-filled" defaultValue="jolio-ui" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="input-invalid">Invalid input</Label>
        <Input id="input-invalid" defaultValue="bad@" aria-invalid="true" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="input-disabled">Disabled input</Label>
        <Input id="input-disabled" defaultValue="Read only" disabled />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="input-file">Attachment</Label>
        <Input id="input-file" type="file" />
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-1.5">
      <Label htmlFor="input-interactive">Repository name</Label>
      <Input id="input-interactive" placeholder="v-esm-single" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Repository name" });

    await expect(input).toHaveValue("");
    await userEvent.type(input, "jolio-kit");
    await expect(input).toHaveValue("jolio-kit");
  },
};

function ClearableInputsDemo({
  onUncontrolledClear,
  onControlledClear,
  onBaseValueChange,
}: {
  onUncontrolledClear: () => void;
  onControlledClear: () => void;
  onBaseValueChange: (value: string, details: unknown) => void;
}) {
  const [controlledValue, setControlledValue] = React.useState("Initial controlled");
  const [numericValue, setNumericValue] = React.useState<string | number>(0);
  const forwardedRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <div className="w-full max-w-xs space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="input-clear-uncontrolled">Uncontrolled clearable</Label>
        <Input
          ref={forwardedRef}
          id="input-clear-uncontrolled"
          clearable
          placeholder="Type to search..."
          onClear={onUncontrolledClear}
          onValueChange={(nextValue, details) => onBaseValueChange(nextValue, details)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-controlled">Controlled clearable</Label>
        <Input
          id="input-clear-controlled"
          clearable
          value={controlledValue}
          onChange={(event) => setControlledValue(event.target.value)}
          onClear={onControlledClear}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-zero">Numeric zero value</Label>
        <Input
          id="input-clear-zero"
          type="number"
          clearable
          value={numericValue}
          onChange={(event) => setNumericValue(event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-search">Search input</Label>
        <Input id="input-clear-search" type="search" clearable defaultValue="tokens" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-sidebar">Sidebar override</Label>
        <Input
          id="input-clear-sidebar"
          clearable
          data-slot="sidebar-input"
          className="bg-background shadow-none"
          defaultValue="navigation"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-disabled">Disabled clearable</Label>
        <Input id="input-clear-disabled" clearable disabled defaultValue="Locked value" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-readonly">Read-only clearable</Label>
        <Input id="input-clear-readonly" clearable readOnly defaultValue="Read-only value" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-clear-file">File non-clearable</Label>
        <Input id="input-clear-file" type="file" clearable />
      </div>

      <form className="space-y-2">
        <div className="space-y-1.5">
          <Label htmlFor="input-clear-form-default">Form reset with default</Label>
          <Input id="input-clear-form-default" clearable defaultValue="initial" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="input-clear-form-empty">Form reset empty</Label>
          <Input id="input-clear-form-empty" clearable placeholder="Temp note" />
        </div>
        <button
          type="reset"
          className="inline-flex h-8 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted"
        >
          Reset form
        </button>
      </form>
    </div>
  );
}

export const Clearable: Story = {
  args: {
    onClear: fn(),
  },
  render: () => (
    <ClearableInputsDemo
      onUncontrolledClear={clearableCallbacks.onUncontrolledClear}
      onControlledClear={clearableCallbacks.onControlledClear}
      onBaseValueChange={clearableCallbacks.onBaseValueChange}
    />
  ),
  play: async ({ canvasElement }) => {
    clearableCallbacks.onUncontrolledClear.mockClear();
    clearableCallbacks.onControlledClear.mockClear();
    clearableCallbacks.onBaseValueChange.mockClear();

    const canvas = within(canvasElement);

    // 1. Uncontrolled clearable: stays mounted across empty <-> non-empty transitions, restores focus
    const uncontrolled = canvas.getByLabelText("Uncontrolled clearable");
    const uncontrolledWrapper = uncontrolled.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(uncontrolledWrapper).not.toBeNull();
    await expect(
      within(uncontrolledWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();

    await userEvent.type(uncontrolled, "hello");
    await expect(canvas.getByLabelText("Uncontrolled clearable")).toBe(uncontrolled);
    await expect(uncontrolled).toHaveValue("hello");
    await expect(uncontrolled).toHaveFocus();

    const clearUncontrolledBtn = within(uncontrolledWrapper).getByRole("button", {
      name: "Clear input",
    });
    await userEvent.click(clearUncontrolledBtn);

    await expect(uncontrolled).toHaveValue("");
    await expect(uncontrolled).toHaveFocus();
    await expect(canvas.getByLabelText("Uncontrolled clearable")).toBe(uncontrolled);
    await expect(
      within(uncontrolledWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();
    await expect(clearableCallbacks.onUncontrolledClear).toHaveBeenCalledTimes(1);
    await expect(clearableCallbacks.onBaseValueChange).toHaveBeenLastCalledWith(
      "",
      expect.anything(),
    );

    // 2. Controlled clearable
    const controlled = canvas.getByLabelText("Controlled clearable");
    const controlledWrapper = controlled.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(controlled).toHaveValue("Initial controlled");
    const clearControlledBtn = within(controlledWrapper).getByRole("button", {
      name: "Clear input",
    });
    await userEvent.click(clearControlledBtn);
    await expect(controlled).toHaveValue("");
    await expect(controlled).toHaveFocus();
    await expect(clearableCallbacks.onControlledClear).toHaveBeenCalledTimes(1);
    await expect(
      within(controlledWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();

    // 3. Numeric value={0} is treated as non-empty
    const zeroInput = canvas.getByLabelText("Numeric zero value");
    const zeroWrapper = zeroInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(zeroInput).toHaveValue(0);
    const clearZeroBtn = within(zeroWrapper).getByRole("button", { name: "Clear input" });
    await userEvent.click(clearZeroBtn);
    await expect(zeroInput).toHaveValue(null);

    // 4. Sidebar data-slot overrideability
    const sidebarInput = canvas.getByLabelText("Sidebar override");
    await expect(sidebarInput).toHaveAttribute("data-slot", "sidebar-input");

    // 5. Disabled, readOnly, and file types never render clear button
    const disabledInput = canvas.getByLabelText("Disabled clearable");
    const disabledWrapper = disabledInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(
      within(disabledWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();

    const readOnlyInput = canvas.getByLabelText("Read-only clearable");
    const readOnlyWrapper = readOnlyInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(
      within(readOnlyWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();

    const fileInput = canvas.getByLabelText("File non-clearable");
    await expect(fileInput.closest('[data-slot="input-wrapper"]')).toBeNull();

    // 6. Form reset restores defaultValue and syncs clear button state via microtask
    const formDefaultInput = canvas.getByLabelText("Form reset with default");
    const formDefaultWrapper = formDefaultInput.closest(
      '[data-slot="input-wrapper"]',
    ) as HTMLElement;
    const formEmptyInput = canvas.getByLabelText("Form reset empty");
    const formEmptyWrapper = formEmptyInput.closest('[data-slot="input-wrapper"]') as HTMLElement;

    await userEvent.click(
      within(formDefaultWrapper).getByRole("button", { name: "Clear input" }),
    );
    await expect(formDefaultInput).toHaveValue("");
    await expect(
      within(formDefaultWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();

    await userEvent.type(formEmptyInput, "transient");
    await expect(
      within(formEmptyWrapper).getByRole("button", { name: "Clear input" }),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Reset form" }));

    await waitFor(async () => {
      await expect(formDefaultInput).toHaveValue("initial");
      await expect(
        within(formDefaultWrapper).getByRole("button", { name: "Clear input" }),
      ).toBeVisible();
      await expect(formEmptyInput).toHaveValue("");
      await expect(
        within(formEmptyWrapper).queryByRole("button", { name: "Clear input" }),
      ).toBeNull();
    });
  },
};

const clearableCallbacks = {
  onUncontrolledClear: fn(),
  onControlledClear: fn(),
  onBaseValueChange: fn(),
};

function PasswordInputsDemo() {
  const [toggleDisabled, setToggleDisabled] = React.useState(false);

  return (
    <div className="w-full max-w-xs space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="input-password-basic">Password</Label>
        <Input id="input-password-basic" type="password" defaultValue="s3cr3t" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-password-clearable">Password with clearable</Label>
        <Input
          id="input-password-clearable"
          type="password"
          clearable
          placeholder="Enter password..."
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-password-readonly">Read-only password</Label>
        <Input
          id="input-password-readonly"
          type="password"
          clearable
          readOnly
          defaultValue="readonly-secret"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="input-password-disabled">Disabled password</Label>
        <Input
          id="input-password-disabled"
          type="password"
          clearable
          disabled
          defaultValue="disabled-secret"
        />
      </div>

      <form className="space-y-2">
        <div className="space-y-1.5">
          <Label htmlFor="input-password-form">Form reset password</Label>
          <Input id="input-password-form" type="password" defaultValue="reset-me" />
        </div>
        <button
          type="reset"
          className="inline-flex h-8 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted"
        >
          Reset password form
        </button>
      </form>

      <div className="space-y-2">
        <div className="space-y-1.5">
          <Label htmlFor="input-password-toggle-disable">Dynamic disabled password</Label>
          <Input
            id="input-password-toggle-disable"
            type="password"
            disabled={toggleDisabled}
            defaultValue="lockable"
          />
        </div>
        <button
          type="button"
          onClick={() => setToggleDisabled((prev) => !prev)}
          className="inline-flex h-8 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted"
        >
          {toggleDisabled ? "Enable password input" : "Disable password input"}
        </button>
      </div>
    </div>
  );
}

export const Password: Story = {
  render: () => <PasswordInputsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 1. Basic password toggle
    const basicInput = canvas.getByLabelText("Password");
    const basicWrapper = basicInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(basicInput).toHaveAttribute("type", "password");

    const basicToggle = within(basicWrapper).getByRole("button", { name: "Show password" });
    await expect(basicToggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(basicToggle);

    await expect(basicInput).toHaveAttribute("type", "text");
    await expect(basicToggle).toHaveAttribute("aria-label", "Hide password");
    await expect(basicToggle).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(basicToggle);
    await expect(basicInput).toHaveAttribute("type", "password");
    await expect(basicToggle).toHaveAttribute("aria-pressed", "false");

    // 2. Combined clearable + password toggle ([Clear] [Toggle])
    const combinedInput = canvas.getByLabelText("Password with clearable");
    const combinedWrapper = combinedInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(
      within(combinedWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();
    await expect(
      within(combinedWrapper).getByRole("button", { name: "Show password" }),
    ).toBeVisible();

    await userEvent.type(combinedInput, "hunter2");
    const actionsButtons = within(combinedWrapper).getAllByRole("button");
    await expect(actionsButtons).toHaveLength(2);
    await expect(actionsButtons[0]).toHaveAttribute("data-slot", "input-clear");
    await expect(actionsButtons[1]).toHaveAttribute("data-slot", "input-password-toggle");

    await userEvent.click(actionsButtons[1]);
    await expect(combinedInput).toHaveAttribute("type", "text");
    await expect(combinedInput).toHaveFocus();

    await userEvent.click(actionsButtons[0]);
    await expect(combinedInput).toHaveValue("");
    await expect(combinedInput).toHaveFocus();
    await expect(
      within(combinedWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();
    await expect(
      within(combinedWrapper).getByRole("button", { name: "Hide password" }),
    ).toBeVisible();

    // 3. Read-only password hides clear button but keeps toggle usable
    const readOnlyInput = canvas.getByLabelText("Read-only password");
    const readOnlyWrapper = readOnlyInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(
      within(readOnlyWrapper).queryByRole("button", { name: "Clear input" }),
    ).toBeNull();
    const readOnlyToggle = within(readOnlyWrapper).getByRole("button", { name: "Show password" });
    await userEvent.click(readOnlyToggle);
    await expect(readOnlyInput).toHaveAttribute("type", "text");

    // 4. Disabled password hides both clear and toggle buttons
    const disabledInput = canvas.getByLabelText("Disabled password");
    const disabledWrapper = disabledInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await expect(within(disabledWrapper).queryAllByRole("button")).toHaveLength(0);

    // 5. Form reset resets showPassword to false
    const formInput = canvas.getByLabelText("Form reset password");
    const formWrapper = formInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    const formToggle = within(formWrapper).getByRole("button", { name: "Show password" });
    await userEvent.click(formToggle);
    await expect(formInput).toHaveAttribute("type", "text");
    await userEvent.click(canvas.getByRole("button", { name: "Reset password form" }));
    await expect(formInput).toHaveAttribute("type", "password");
    await expect(formToggle).toHaveAttribute("aria-pressed", "false");

    // 6. Toggling disabled resets showPassword to false even after re-enabling
    const dynamicInput = canvas.getByLabelText("Dynamic disabled password");
    const dynamicWrapper = dynamicInput.closest('[data-slot="input-wrapper"]') as HTMLElement;
    await userEvent.click(within(dynamicWrapper).getByRole("button", { name: "Show password" }));
    await expect(dynamicInput).toHaveAttribute("type", "text");

    await userEvent.click(canvas.getByRole("button", { name: "Disable password input" }));
    await expect(dynamicInput).toHaveAttribute("type", "password");
    await expect(within(dynamicWrapper).queryAllByRole("button")).toHaveLength(0);

    await userEvent.click(canvas.getByRole("button", { name: "Enable password input" }));
    await expect(dynamicInput).toHaveAttribute("type", "password");
    await expect(
      within(dynamicWrapper).getByRole("button", { name: "Show password" }),
    ).toHaveAttribute("aria-pressed", "false");
  },
};
