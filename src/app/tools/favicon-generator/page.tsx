import { FaviconGenerator } from "@/components/features/favicon-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/favicon-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/favicon-generator">
      <FaviconGenerator />
    </ToolPageLayout>
  );
}