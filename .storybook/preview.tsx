import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import type { Preview } from "@storybook/react-vite";
import "../registry/default/styles/globals.css";

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <AnimateUIProvider>
        <ReducedMotionConfig>
          <Story />
        </ReducedMotionConfig>
      </AnimateUIProvider>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
    },
    a11y: {
      test: "error",
    },
  },
};

export default preview;
