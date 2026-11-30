import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const COVER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 320'%3E%3Cdefs%3E%3ClinearGradient id='cardGrad' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231a6cc4'/%3E%3Cstop offset='100%25' stop-color='%23805ad5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='320' fill='url(%23cardGrad)'/%3E%3Ccircle cx='160' cy='160' r='76' fill='%23ffffff' fill-opacity='0.2'/%3E%3Ccircle cx='460' cy='140' r='110' fill='%23ffffff' fill-opacity='0.14'/%3E%3C/svg%3E";

const meta = {
  title: "UI/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Create project</CardTitle>
        <CardDescription>Deploy your new workspace in one click.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            Docs
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="card-project-name">Project name</Label>
          <Input id="card-project-name" defaultValue="jolio-design-system" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="card-project-region">Region</Label>
          <Input id="card-project-region" defaultValue="us-west-2" />
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Deploy</Button>
      </CardFooter>
    </Card>
  ),
};

export const SmallSize: Story = {
  render: () => (
    <Card size="sm" className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Compact summary</CardTitle>
        <CardDescription>Last synced 2 minutes ago.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">63 components indexed and ready for distribution.</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" className="w-full">
          Sync registry
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const WithMedia: Story = {
  render: () => (
    <Card className="w-full max-w-sm">
      <img
        src={COVER_IMAGE}
        alt="Gradient showcase banner for Jolio UI"
        className="aspect-video w-full object-cover"
      />
      <CardHeader>
        <CardTitle>Design tokens v2</CardTitle>
        <CardDescription>Updated color ramp and spacing scale across Base UI.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm">
          Explore tokens
        </Button>
      </CardFooter>
    </Card>
  ),
};
