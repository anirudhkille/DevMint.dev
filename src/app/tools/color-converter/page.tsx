import { ColorConverter } from "@/components/features/color-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/color-converter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/color-converter">
      <ColorConverter />
    </ToolPageLayout>
  );
}