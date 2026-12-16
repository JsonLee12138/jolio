import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { isString } from "@/lib/utils";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ai/questionnaire";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "AI/Questionnaire",
  component: Questionnaire,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Questionnaire>;

export default meta;

type Story = StoryObj<typeof meta>;

interface QuestionnaireSubmission {
  framework: string;
  notes: string;
}

function QuestionnaireFlowDemo() {
  const { text } = useStoryLocale();

  const [submitted, setSubmitted] = React.useState<QuestionnaireSubmission | null>(null);

  return (
    <div className="max-w-md space-y-4">
      <Questionnaire
        defaultItem="framework"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const frameworkEntry = formData.get("framework");
          const notesEntry = formData.get("notes");
          setSubmitted({
            framework: isString(frameworkEntry) ? frameworkEntry : "",
            notes: isString(notesEntry) ? notesEntry : "",
          });
        }}
      >
        <QuestionnaireProgress />

        <QuestionnaireItem name="framework" required>
          <QuestionnaireTitle>
            <StoryText en="Which UI target are you configuring?" zh="您正在配置哪个 UI 目标？" />
          </QuestionnaireTitle>
          <QuestionnaireDescription>
            <StoryText
              en="Select the primary runtime for your Base Nova component installation."
              zh="请选择 Base Nova 组件安装的主要运行时。"
            />
          </QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="react">
              <span>React 19 + Vite</span>
              <QuestionnaireChoiceDescription>
                <StoryText
                  en="Recommended for Storybook 10 and Mode A source registries."
                  zh="推荐用于 Storybook 10 与 Mode A 源码注册表。"
                />
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice value="nextjs">
              <span>Next.js App Router</span>
              <QuestionnaireChoiceDescription>
                <StoryText
                  en="Supports server components and client boundary directives."
                  zh="支持服务端组件与客户端边界指令。"
                />
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>

        <QuestionnaireItem name="notes">
          <QuestionnaireTitle>
            <StoryText en="Any additional registry notes?" zh="还有其他注册表备注吗？" />
          </QuestionnaireTitle>
          <QuestionnaireDescription>
            <StoryText
              en="Share optional constraints or theme preferences for this workspace."
              zh="分享此工作区的可选约束或主题偏好。"
            />
          </QuestionnaireDescription>
          <QuestionnaireInput
            aria-label={text("Additional setup notes", "补充设置备注")}
            placeholder={text(
              "e.g., Strict axe-core a11y checks",
              "例如：严格的 axe-core 无障碍检查",
            )}
          />
          <QuestionnaireError />
        </QuestionnaireItem>

        <QuestionnaireActions>
          <QuestionnairePrevious>{text("Previous", "上一步")}</QuestionnairePrevious>
          <QuestionnaireSkip>{text("Skip", "跳过")}</QuestionnaireSkip>
          <QuestionnaireNext>{text("Next", "下一步")}</QuestionnaireNext>
          <QuestionnaireSubmit>{text("Submit", "提交")}</QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>

      {submitted ? (
        <div
          data-testid="questionnaire-result"
          className="rounded-lg border bg-muted/50 p-3 text-sm"
          role="status"
        >
          {text(
            `Submitted: ${submitted.framework || "none"} · ${submitted.notes || "no notes"}`,
            `已提交：${submitted.framework || "无"} · ${submitted.notes || "无备注"}`,
          )}
        </div>
      ) : null}
    </div>
  );
}

export const Default: Story = {
  render: () => <QuestionnaireFlowDemo />,
};

export const Interactive: Story = {
  render: () => <QuestionnaireFlowDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const progress = canvas.getByRole("progressbar", { name: "Questionnaire progress" });

    await expect(progress).toHaveTextContent("Question 1 of 2");

    const reactRadio = canvas.getByRole("radio", { name: /React 19 \+ Vite/i });
    await userEvent.click(reactRadio);
    await expect(reactRadio).toBeChecked();

    const nextButton = canvas.getByRole("button", { name: "Next" });
    await userEvent.click(nextButton);

    await waitFor(
      async () => {
        await expect(progress).toHaveTextContent("Question 2 of 2");
      },
      { timeout: 3000 },
    );

    const notesInput = canvas.getByLabelText("Additional setup notes");
    await userEvent.type(notesInput, "Zero a11y overrides");

    const submitButton = canvas.getByRole("button", { name: "Submit" });
    await userEvent.click(submitButton);

    await waitFor(
      async () => {
        await expect(canvas.getByTestId("questionnaire-result")).toHaveTextContent(
          "Submitted: react · Zero a11y overrides",
        );
      },
      { timeout: 3000 },
    );

    // Wait for Animate UI's 200ms question color-fade transition to settle before axe-core runs.
    await new Promise((resolve) => setTimeout(resolve, 250));
  },
};
