import { HashGenerator } from "@/components/features/hash-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/hash-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/hash-generator">
      <HashGenerator />
    </ToolPageLayout>
  );
}