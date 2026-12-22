import { JsonFormatter } from "@/components/features/json-formatter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/json-formatter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/json-formatter">
      <JsonFormatter />
    </ToolPageLayout>
  );
}