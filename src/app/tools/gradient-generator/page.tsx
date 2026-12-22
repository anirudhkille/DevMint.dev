import { GradientGenerator } from "@/components/features/gradient-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/gradient-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/gradient-generator">
      <GradientGenerator />
    </ToolPageLayout>
  );
}