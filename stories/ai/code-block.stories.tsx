import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileCode2Icon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ai/code-block";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { StoryText } from "../story-i18n";

const sampleTsx = `import { Button } from "@/components/ui/button";

export function PublishBanner() {
  return (
    <Button variant="default" size="sm">
      Deploy registry
    </Button>
  );
}`;

const meta = {
  title: "AI/CodeBlock",
  component: CodeBlock,
  tags: ["autodocs"],
  args: {
    variant: "default",
    size: "default",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "destructive"],
    },
    size: {
      control: "select",
      options: ["default", "sm"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

function HighlightedCodeBlockDemo({
  code,
  language,
  title,
  lineNumbers = true,
}: {
  code: string;
  language: string;
  title: string;
  lineNumbers?: boolean;
}) {
  const lines = useHighlightedCode(code, language);

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCode2Icon />
          <span>{title}</span>
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers={lineNumbers}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
      <CodeBlockFooter className="text-xs">
        <span>
          <StoryText en="TSX · Shiki highlighted" zh="TSX · Shiki 高亮" />
        </span>
      </CodeBlockFooter>
    </CodeBlock>
  );
}

export const Default: Story = {
  render: () => (
    <HighlightedCodeBlockDemo code={sampleTsx} language="tsx" title="publish-banner.tsx" />
  ),
};

export const PlainLineNumbered: Story = {
  render: () => (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>scripts/gate-check.js</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={"pnpm --filter jolio run test\nvp check"} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>{"pnpm --filter jolio run test\nvp check"}</CodeBlockContent>
    </CodeBlock>
  ),
};

export const DiffLines: Story = {
  render: () => (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>button.stories.tsx</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers startLine={12}>
        <CodeBlockLine variant="default">{"const variant = 'default';"}</CodeBlockLine>
        <CodeBlockLine variant="removed">{"const size = 'xs';"}</CodeBlockLine>
        <CodeBlockLine variant="added">{"const size = 'sm';"}</CodeBlockLine>
        <CodeBlockLine variant="highlighted">{"return <Button size={size} />;"}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  ),
};

export const Interactive: Story = {
  render: () => (
    <HighlightedCodeBlockDemo code={sampleTsx} language="tsx" title="publish-banner.tsx" />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(
      async () => {
        const tokens = canvasElement.querySelectorAll('[data-slot="code-block-line"] span[style]');
        await expect(tokens.length).toBeGreaterThan(0);
      },
      { timeout: 5000 },
    );

    const copyButton = canvas.getByRole("button", { name: "Copy" });
    await expect(copyButton).toBeVisible();
    await userEvent.click(copyButton);
  },
};
