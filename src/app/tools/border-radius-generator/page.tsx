import { BorderRadiusGenerator } from "@/components/features/border-radius-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/border-radius-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/border-radius-generator">
      <BorderRadiusGenerator />
    </ToolPageLayout>
  );
}
