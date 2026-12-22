import { JsonPathQuery } from "@/components/features/jsonpath-query";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/jsonpath");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/jsonpath">
      <JsonPathQuery />
    </ToolPageLayout>
  );
}
