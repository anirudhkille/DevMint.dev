import { MarkdownTableGenerator } from "@/components/features/markdown-table-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/markdown-table");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/markdown-table">
      <MarkdownTableGenerator />
    </ToolPageLayout>
  );
}
