import { BoxShadowGenerator } from "@/components/features/box-shadow-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/box-shadow-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/box-shadow-generator">
      <BoxShadowGenerator />
    </ToolPageLayout>
  );
}
