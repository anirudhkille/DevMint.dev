import { HtmlMinifier } from "@/components/features/html-minifier";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/html-minifier");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/html-minifier">
      <HtmlMinifier />
    </ToolPageLayout>
  );
}