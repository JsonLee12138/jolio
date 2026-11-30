import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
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
} from "@/components/ui/questionnaire";

const meta = {
  title: "UI/Questionnaire",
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

function QuestionnaireFlowDemo() {
  const [submitted, setSubmitted] = React.useState<{
    framework: string;
    notes: string;
  } | null>(null);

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
            framework: typeof frameworkEntry === "string" ? frameworkEntry : "",
            notes: typeof notesEntry === "string" ? notesEntry : "",
          });
        }}
      >
        <QuestionnaireProgress />

        <QuestionnaireItem name="framework" required>
          <QuestionnaireTitle>Which UI target are you configuring?</QuestionnaireTitle>
          <QuestionnaireDescription>
            Select the primary runtime for your Base Nova component installation.
          </QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="react">
              <span>React 19 + Vite</span>
              <QuestionnaireChoiceDescription>
                Recommended for Storybook 10 and Mode A source registries.
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice value="nextjs">
              <span>Next.js App Router</span>
              <QuestionnaireChoiceDescription>
                Supports server components and client boundary directives.
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>

        <QuestionnaireItem name="notes">
          <QuestionnaireTitle>Any additional registry notes?</QuestionnaireTitle>
          <QuestionnaireDescription>
            Share optional constraints or theme preferences for this workspace.
          </QuestionnaireDescription>
          <QuestionnaireInput
            aria-label="Additional setup notes"
            placeholder="e.g., Strict axe-core a11y checks"
          />
          <QuestionnaireError />
        </QuestionnaireItem>

        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireSkip />
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </QuestionnaireActions>
      </Questionnaire>

      {submitted ? (
        <div
          data-testid="questionnaire-result"
          className="rounded-lg border bg-muted/50 p-3 text-sm"
          role="status"
        >
          Submitted: {submitted.framework || "none"} · {submitted.notes || "no notes"}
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
