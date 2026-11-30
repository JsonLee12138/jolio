import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";

const FRAMEWORKS: string[] = ["Next.js", "Vite", "Astro", "Remix", "Nuxt"];

const GROUPED_TOOLS = [
  {
    value: "Bundlers",
    items: ["Vite", "Rolldown", "Webpack"],
  },
  {
    value: "Frameworks",
    items: ["React", "Solid", "Svelte"],
  },
];

function MultiSelectComboboxDemo() {
  const anchor = useComboboxAnchor();
  const [selected, setSelected] = useState<string[]>(["Vite", "Astro"]);

  return (
    <div className="w-full max-w-sm space-y-2">
      <Label htmlFor="combobox-chips-input">Tech stack</Label>
      <Combobox items={FRAMEWORKS} multiple value={selected} onValueChange={setSelected}>
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values: string[]) => (
              <>
                {values.map((item) => (
                  <ComboboxChip key={item} showRemove={false}>
                    {item}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput id="combobox-chips-input" placeholder="Add framework..." />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList aria-label="Available frameworks">
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

const meta = {
  title: "UI/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-2">
      <Label htmlFor="combobox-default">Framework</Label>
      <Combobox items={FRAMEWORKS} defaultValue="Vite">
        <ComboboxInput id="combobox-default" showTrigger={false} placeholder="Select a framework" />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList aria-label="Framework options">
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

export const Grouped: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-2">
      <Label htmlFor="combobox-grouped">Toolchain</Label>
      <Combobox items={GROUPED_TOOLS}>
        <ComboboxInput id="combobox-grouped" showTrigger={false} placeholder="Search tools..." />
        <ComboboxContent>
          <ComboboxEmpty>No matching tool.</ComboboxEmpty>
          <ComboboxList aria-label="Toolchain options">
            {(group: { value: string; items: string[] }, index: number) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
                {index < GROUPED_TOOLS.length - 1 && <ComboboxSeparator />}
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

export const MultiSelectChips: Story = {
  render: () => <MultiSelectComboboxDemo />,
};

export const Interactive: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-2">
      <Label htmlFor="combobox-interactive">Target framework</Label>
      <Combobox items={FRAMEWORKS}>
        <ComboboxInput
          id="combobox-interactive"
          showTrigger={false}
          placeholder="Select framework..."
        />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList aria-label="Target framework options">
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const input = canvas.getByRole("combobox", { name: "Target framework" });
    await userEvent.click(input);
    await userEvent.type(input, "As");

    await waitFor(
      async () => {
        const option = body.getByRole("option", { name: "Astro" });
        await expect(option).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(body.getByRole("option", { name: "Astro" }));
    await waitFor(
      async () => {
        await expect(input).toHaveValue("Astro");
        await expect(body.queryByRole("listbox")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
