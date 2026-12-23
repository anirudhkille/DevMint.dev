import { BaseConverter } from "@/components/features/base-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/base-converter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/base-converter">
      <BaseConverter />
    </ToolPageLayout>
  );
}
