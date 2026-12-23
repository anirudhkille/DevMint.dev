import { HtmlEntityEncoder } from "@/components/features/html-entity-encoder";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/html-entities");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/html-entities">
      <HtmlEntityEncoder />
    </ToolPageLayout>
  );
}
