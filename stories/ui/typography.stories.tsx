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
import { StoryText } from "../story-i18n";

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
      <TypographyH1>
        <StoryText en="Taxing Laughter: The Joke Tax Chronicles" zh="笑声征税：笑话税编年史" />
      </TypographyH1>
      <TypographyLead className="mt-4">
        <StoryText
          en="A modal dialog that interrupts the user with important content and expects a response."
          zh="一个会中断当前流程、向用户展示重要信息并等待响应的模态对话框。"
        />
      </TypographyLead>
      <TypographyH2 className="mt-10">
        <StoryText en="The People of the Kingdom" zh="王国中的臣民" />
      </TypographyH2>
      <TypographyP>
        <StoryText
          en="The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax."
          zh="国王看到臣民们变得快乐了许多，意识到了自己的错误，于是废除了笑话税。"
        />
      </TypographyP>
      <TypographyBlockquote>
        <StoryText
          en="“After all,” he said, “everyone enjoys a good joke, so it's only fair that they should pay for the privilege.”"
          zh="“毕竟，”他说道，“每个人都喜欢好笑话，因此为此付出一点代价也是理所当然的。”"
        />
      </TypographyBlockquote>
      <TypographyH3 className="mt-8">
        <StoryText en="The Joke Tax" zh="笑话税" />
      </TypographyH3>
      <TypographyP>
        <StoryText
          en="The king's subjects were not amused. They grumbled and complained, but the king was firm:"
          zh="王国的臣民们对此并不买账。他们纷纷抱怨和抗议，但国王态度坚决："
        />
      </TypographyP>
      <TypographyList>
        <li>
          <StoryText en="1st level of puns: 5 gold coins" zh="一级双关笑话：5 枚金币" />
        </li>
        <li>
          <StoryText en="2nd level of jokes: 10 gold coins" zh="二级幽默笑话：10 枚金币" />
        </li>
        <li>
          <StoryText en="3rd level of one-liners: 20 gold coins" zh="三级妙语金句：20 枚金币" />
        </li>
      </TypographyList>
      <TypographyH4 className="mt-8">
        <StoryText en="People stopped telling jokes" zh="人们不再讲笑话了" />
      </TypographyH4>
      <TypographyP>
        <StoryText en="Install the typography tokens with " zh="通过 " />
        <TypographyInlineCode>npx shadcn@latest add @jolio/typography</TypographyInlineCode>
        <StoryText
          en=" to style long-form documentation consistently."
          zh=" 安装排版令牌，让长文档样式始终保持一致。"
        />
      </TypographyP>
      <div className="mt-6 space-y-2 border-t pt-4">
        <TypographyLarge>
          <StoryText en="Are you absolutely sure?" zh="确定要继续吗？" />
        </TypographyLarge>
        <div>
          <TypographySmall>
            <StoryText en="Email address" zh="邮箱地址" />
          </TypographySmall>
        </div>
        <TypographyMuted>
          <StoryText en="Enter your email address." zh="请输入您的邮箱地址。" />
        </TypographyMuted>
      </div>
    </article>
  ),
};

export const TextVariants: Story = {
  render: () => (
    <div className="max-w-xl space-y-4">
      <TypographyLead>
        <StoryText
          en="Lead paragraph introducing a section with muted hierarchy."
          zh="以柔和视觉层级引出章节内容的导语段落。"
        />
      </TypographyLead>
      <TypographyP>
        <StoryText en="Standard body copy with " zh="包含 " />
        <TypographyInlineCode>@jolio/typography</TypographyInlineCode>
        <StoryText en=" inline code formatting." zh=" 行内代码样式的标准正文文案。" />
      </TypographyP>
      <TypographyBlockquote>
        <StoryText
          en="Consistent editorial rhythm makes dense registry documentation scannable."
          zh="一致的排版节奏让内容丰富的组件库文档更易于快速浏览。"
        />
      </TypographyBlockquote>
      <TypographyList>
        <li>
          <StoryText
            en="Semantic HTML elements for headings, lists, quotes, and code"
            zh="用于标题、列表、引用与代码的语义化 HTML 元素"
          />
        </li>
        <li>
          <StoryText
            en="Tailwind v4 token alignment with zero external dependencies"
            zh="与 Tailwind v4 令牌对齐且零外部依赖"
          />
        </li>
      </TypographyList>
      <TypographyLarge>
        <StoryText en="Large callout text" zh="大号强调文本" />
      </TypographyLarge>
      <div>
        <TypographySmall>
          <StoryText en="Small form caption" zh="小号表单说明文字" />
        </TypographySmall>
      </div>
      <TypographyMuted>
        <StoryText
          en="Muted helper note for secondary metadata."
          zh="用于次要元数据的柔和辅助说明。"
        />
      </TypographyMuted>
    </div>
  ),
};
