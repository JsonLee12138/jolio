import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const jolioRoot = path.resolve(import.meta.dirname, "..");
const shadcnBin = path.join(jolioRoot, "node_modules", "shadcn", "dist", "index.js");
const tscBin = path.join(jolioRoot, "node_modules", "typescript", "bin", "tsc");

function getInstalledVersion(packageName: string): string {
  const pkgJsonPath = path.join(jolioRoot, "node_modules", packageName, "package.json");
  // SAFETY: Installed package's `package.json` contains a semver `version` string.
  const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8")) as { version: string };

  return pkg.version;
}

test("installs @jolio components via shadcn CLI into an isolated consumer and typechecks", () => {
  const consumerDir = fs.mkdtempSync(path.join(os.tmpdir(), "jolio-e2e-"));

  try {
    fs.mkdirSync(path.join(consumerDir, "src"), { recursive: true });

    // Pre-declare runtime/dev deps matching workspace versions so shadcn skips external npm installs.
    fs.writeFileSync(
      path.join(consumerDir, "package.json"),
      JSON.stringify(
        {
          name: "jolio-e2e-consumer",
          private: true,
          type: "module",
          dependencies: {
            "@animate-ui/react": getInstalledVersion("@animate-ui/react"),
            "@animateicons/react": getInstalledVersion("@animateicons/react"),
            "@base-ui/react": getInstalledVersion("@base-ui/react"),
            "@shadcn/react": getInstalledVersion("@shadcn/react"),
            "@tanstack/react-table": getInstalledVersion("@tanstack/react-table"),
            "class-variance-authority": getInstalledVersion("class-variance-authority"),
            clsx: getInstalledVersion("clsx"),
            dayjs: getInstalledVersion("dayjs"),
            "lucide-react": getInstalledVersion("lucide-react"),
            motion: getInstalledVersion("motion"),
            react: getInstalledVersion("react"),
            "react-dom": getInstalledVersion("react-dom"),
            "tailwind-merge": getInstalledVersion("tailwind-merge"),
          },
          devDependencies: {
            "@types/react": getInstalledVersion("@types/react"),
            "@types/react-dom": getInstalledVersion("@types/react-dom"),
            typescript: getInstalledVersion("typescript"),
          },
        },
        null,
        2,
      ) + "\n",
    );

    fs.writeFileSync(
      path.join(consumerDir, "tsconfig.json"),
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2023",
            lib: ["ES2023", "DOM", "DOM.Iterable"],
            module: "ESNext",
            moduleResolution: "Bundler",
            jsx: "react-jsx",
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            paths: {
              "@/*": ["./src/*"],
            },
          },
          include: ["src"],
        },
        null,
        2,
      ) + "\n",
    );

    fs.writeFileSync(path.join(consumerDir, "src", "index.css"), '@import "tailwindcss";\n');

    fs.writeFileSync(
      path.join(consumerDir, "components.json"),
      JSON.stringify(
        {
          $schema: "https://ui.shadcn.com/schema.json",
          style: "base-nova",
          rsc: false,
          tsx: true,
          tailwind: {
            config: "",
            css: "src/index.css",
            baseColor: "neutral",
            cssVariables: true,
            prefix: "",
          },
          iconLibrary: "lucide",
          aliases: {
            components: "@/components",
            utils: "@/lib/utils",
            ui: "@/components/ui",
            lib: "@/lib",
            hooks: "@/hooks",
          },
          registries: {
            "@jolio": "http://127.0.0.1:6007/r/{name}.json",
          },
        },
        null,
        2,
      ) + "\n",
    );

    fs.symlinkSync(
      path.join(jolioRoot, "node_modules"),
      path.join(consumerDir, "node_modules"),
      "dir",
    );

    execFileSync(
      process.execPath,
      [
        shadcnBin,
        "add",
        "@jolio/button",
        "@jolio/dialog",
        "@jolio/date-picker",
        "@jolio/date-time-picker",
        "@jolio/data-table",
        "@jolio/typography",
        "@jolio/bubble",
        "@jolio/message-scroller",
        "@jolio/search-form",
        "@jolio/trace",
        "--yes",
        "--overwrite",
        "--cwd",
        consumerDir,
      ],
      {
        cwd: consumerDir,
        encoding: "utf8",
        env: { ...process.env, CI: "true" },
      },
    );

    const resolveConsumerPath = (...segments: string[]) => path.join(consumerDir, ...segments);

    const expectedRelativePaths = [
      "src/components/ui/button.tsx",
      "src/components/ui/button.module.css",
      "src/components/ui/button.module.css.d.ts",
      "src/components/ui/calendar.tsx",
      "src/components/ui/dialog.tsx",
      "src/components/ui/date-picker.tsx",
      "src/components/ui/date-time-picker.tsx",
      "src/components/ui/data-table.tsx",
      "src/components/ui/typography.tsx",
      "src/components/ai/bubble.tsx",
      "src/components/ai/message-scroller.tsx",
      "src/components/ai/trace.tsx",
      "src/components/ai/trace.module.css",
      "src/components/ai/trace.module.css.d.ts",
      "src/components/cms/search-form/index.tsx",
      "src/components/cms/search-form/types.ts",
      "src/components/cms/search-form/utils.ts",
      "src/components/cms/search-form/controls.tsx",
      "src/lib/date.ts",
      "src/lib/scroll-fade.ts",
      "src/lib/scroll-fade.module.css",
      "src/lib/scroll-fade.module.css.d.ts",
      "src/lib/utils.ts",
    ];

    for (const relPath of expectedRelativePaths) {
      expect(fs.existsSync(resolveConsumerPath(relPath)), `Expected ${relPath}`).toBe(true);
    }

    const buttonSource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/button.tsx"),
      "utf8",
    );

    const calendarSource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/calendar.tsx"),
      "utf8",
    );

    const dialogSource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/dialog.tsx"),
      "utf8",
    );

    const datePickerSource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/date-picker.tsx"),
      "utf8",
    );

    const dateTimePickerSource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/date-time-picker.tsx"),
      "utf8",
    );

    const dataTableSource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/data-table.tsx"),
      "utf8",
    );

    const typographySource = fs.readFileSync(
      resolveConsumerPath("src/components/ui/typography.tsx"),
      "utf8",
    );

    const searchFormSource = fs.readFileSync(
      resolveConsumerPath("src/components/cms/search-form/index.tsx"),
      "utf8",
    );

    const dateLibSource = fs.readFileSync(resolveConsumerPath("src/lib/date.ts"), "utf8");
    const utilsSource = fs.readFileSync(resolveConsumerPath("src/lib/utils.ts"), "utf8");

    expect(buttonSource).toContain(
      'import { Button as ButtonPrimitive } from "@base-ui/react/button"',
    );
    expect(buttonSource).toContain('import { cn } from "@/lib/utils"');
    expect(buttonSource).toContain("export { Button, buttonVariants }");
    expect(calendarSource).toContain('from "@/lib/date"');
    expect(calendarSource).not.toContain("react-day-picker");
    expect(calendarSource).not.toContain("date-fns");
    expect(dialogSource).toContain("@animate-ui/react");
    expect(dialogSource).toContain('import { Button } from "@/components/ui/button"');
    expect(dialogSource).toContain('import { cn } from "@/lib/utils"');
    expect(datePickerSource).toContain('import { Calendar } from "@/components/ui/calendar"');
    expect(datePickerSource).toContain(
      'import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"',
    );
    expect(datePickerSource).toContain('from "@/lib/date"');
    expect(dateTimePickerSource).toContain('import { Calendar } from "@/components/ui/calendar"');
    expect(dateTimePickerSource).toContain(
      'import { ScrollArea } from "@/components/ui/scroll-area"',
    );
    expect(dateTimePickerSource).toContain('from "@/lib/date"');
    expect(dataTableSource).toContain('from "@tanstack/react-table"');
    expect(dataTableSource).toContain('from "@/components/ui/table"');
    expect(typographySource).toContain("TypographyH1");
    expect(searchFormSource).toContain('import { Button } from "@/components/ui/button"');
    expect(searchFormSource).toMatch(/import \{[^}]*\bcn\b[^}]*\} from "@\/lib\/utils"/);
    expect(searchFormSource).toContain('from "./controls"');
    expect(dateLibSource).toContain('import dayjs, { type Dayjs } from "dayjs"');
    expect(utilsSource).toContain("export function cn(");

    // Add a strict consumer usage file rendering Button, Dialog, DatePicker, DateTimePicker, DataTable, and Typography.
    fs.writeFileSync(
      path.join(consumerDir, "src", "consumer-smoke.tsx"),
      [
        'import type { ColumnDef } from "@tanstack/react-table";',
        'import { Bubble, BubbleContent } from "@/components/ai/bubble";',
        "import {",
        "  MessageScroller,",
        "  MessageScrollerButton,",
        "  MessageScrollerContent,",
        "  MessageScrollerProvider,",
        "  MessageScrollerViewport,",
        '} from "@/components/ai/message-scroller";',
        'import { Trace, TraceLine, TraceTitle } from "@/components/ai/trace";',
        'import { SearchForm } from "@/components/cms/search-form";',
        'import { Button } from "@/components/ui/button";',
        'import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";',
        'import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";',
        'import { DateTimePicker, DateTimeRangePicker } from "@/components/ui/date-time-picker";',
        "import {",
        "  Dialog,",
        "  DialogContent,",
        "  DialogDescription,",
        "  DialogHeader,",
        "  DialogTitle,",
        "  DialogTrigger,",
        '} from "@/components/ui/dialog";',
        'import { TypographyH1, TypographyP } from "@/components/ui/typography";',
        'import { cn } from "@/lib/utils";',
        "",
        "type RowItem = { email: string };",
        "",
        "const columns: ColumnDef<RowItem>[] = [",
        "  {",
        '    accessorKey: "email",',
        '    header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,',
        "  },",
        "];",
        "",
        'const rows: RowItem[] = [{ email: "ada@example.com" }];',
        "",
        "export function ConsumerSmoke() {",
        "  return (",
        '    <div className="space-y-4">',
        "      <TypographyH1>Registry install verified</TypographyH1>",
        "      <TypographyP>All installed @jolio components compile cleanly.</TypographyP>",
        '      <DatePicker aria-label="Release date" />',
        '      <DateRangePicker aria-label="Release window" />',
        '      <DateTimePicker aria-label="Launch timestamp" />',
        '      <DateTimeRangePicker aria-label="Maintenance window" />',
        '      <DataTable columns={columns} data={rows} searchKey="email" enableRowSelection />',
        "      <Bubble><BubbleContent>AI group install verified</BubbleContent></Bubble>",
        "      <Trace>",
        '        <TraceLine status="running">',
        "          <TraceTitle>Running</TraceTitle>",
        "        </TraceLine>",
        "      </Trace>",
        "      <MessageScrollerProvider>",
        "        <MessageScroller>",
        "          <MessageScrollerViewport>",
        "            <MessageScrollerContent />",
        "          </MessageScrollerViewport>",
        "          <MessageScrollerButton />",
        "        </MessageScroller>",
        "      </MessageScrollerProvider>",
        '      <SearchForm fields={[{ name: "email", label: "Email", type: "input" }]} />',
        "      <Dialog>",
        '        <DialogTrigger render={<Button variant="outline" size="sm" className={cn("px-4")} />}>',
        "          Install verified",
        "        </DialogTrigger>",
        "        <DialogContent>",
        "          <DialogHeader>",
        "            <DialogTitle>Registry install verified</DialogTitle>",
        "            <DialogDescription>",
        "              Button and Animate UI Dialog resolved cleanly from @jolio.",
        "            </DialogDescription>",
        "          </DialogHeader>",
        "        </DialogContent>",
        "      </Dialog>",
        "    </div>",
        "  );",
        "}",
        "",
      ].join("\n"),
    );

    execFileSync(
      process.execPath,
      [tscBin, "--noEmit", "-p", path.join(consumerDir, "tsconfig.json")],
      {
        cwd: consumerDir,
        encoding: "utf8",
      },
    );
  } finally {
    fs.rmSync(consumerDir, { recursive: true, force: true });
  }
});
