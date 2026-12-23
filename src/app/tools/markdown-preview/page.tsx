import { MarkdownPreview } from "@/components/features/markdown-preview";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/markdown-preview");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/markdown-preview">
      <MarkdownPreview />
    </ToolPageLayout>
  );
}
