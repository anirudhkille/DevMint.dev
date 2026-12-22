import { TextCaseConverter } from "@/components/features/text-case-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/text-case");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/text-case">
      <TextCaseConverter />
    </ToolPageLayout>
  );
}