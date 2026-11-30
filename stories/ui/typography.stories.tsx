import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  TypographyBlockquote,
  TypographyH1,
  TypographyH2,
  TypographyH3,
  TypographyH4,
  TypographyInlineCode,
  TypographyLarge,
  TypographyLead,
  TypographyList,
  TypographyMuted,
  TypographyP,
  TypographySmall,
} from "@/components/ui/typography";

const meta = {
  title: "UI/Typography",
  component: TypographyH1,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof TypographyH1>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <article className="max-w-2xl">
      <TypographyH1>Taxing Laughter: The Joke Tax Chronicles</TypographyH1>
      <TypographyLead className="mt-4">
        A modal dialog that interrupts the user with important content and expects a response.
      </TypographyLead>
      <TypographyH2 className="mt-10">The People of the Kingdom</TypographyH2>
      <TypographyP>
        The king, seeing how much happier his subjects were, realized the error of his ways and
        repealed the joke tax.
      </TypographyP>
      <TypographyBlockquote>
        &ldquo;After all,&rdquo; he said, &ldquo;everyone enjoys a good joke, so it&apos;s only fair
        that they should pay for the privilege.&rdquo;
      </TypographyBlockquote>
      <TypographyH3 className="mt-8">The Joke Tax</TypographyH3>
      <TypographyP>
        The king&apos;s subjects were not amused. They grumbled and complained, but the king was
        firm:
      </TypographyP>
      <TypographyList>
        <li>1st level of puns: 5 gold coins</li>
        <li>2nd level of jokes: 10 gold coins</li>
        <li>3rd level of one-liners: 20 gold coins</li>
      </TypographyList>
      <TypographyH4 className="mt-8">People stopped telling jokes</TypographyH4>
      <TypographyP>
        Install the typography tokens with{" "}
        <TypographyInlineCode>npx shadcn@latest add @jolio/typography</TypographyInlineCode> to
        style long-form documentation consistently.
      </TypographyP>
      <div className="mt-6 space-y-2 border-t pt-4">
        <TypographyLarge>Are you absolutely sure?</TypographyLarge>
        <div>
          <TypographySmall>Email address</TypographySmall>
        </div>
        <TypographyMuted>Enter your email address.</TypographyMuted>
      </div>
    </article>
  ),
};

export const TextVariants: Story = {
  render: () => (
    <div className="max-w-xl space-y-4">
      <TypographyLead>Lead paragraph introducing a section with muted hierarchy.</TypographyLead>
      <TypographyP>
        Standard body copy with <TypographyInlineCode>@jolio/typography</TypographyInlineCode>{" "}
        inline code formatting.
      </TypographyP>
      <TypographyBlockquote>
        Consistent editorial rhythm makes dense registry documentation scannable.
      </TypographyBlockquote>
      <TypographyList>
        <li>Semantic HTML elements for headings, lists, quotes, and code</li>
        <li>Tailwind v4 token alignment with zero external dependencies</li>
      </TypographyList>
      <TypographyLarge>Large callout text</TypographyLarge>
      <div>
        <TypographySmall>Small form caption</TypographySmall>
      </div>
      <TypographyMuted>Muted helper note for secondary metadata.</TypographyMuted>
    </div>
  ),
};
