import { MetaTagGenerator } from "@/components/features/meta-tag-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/meta-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/meta-generator">
      <MetaTagGenerator />
    </ToolPageLayout>
  );
}