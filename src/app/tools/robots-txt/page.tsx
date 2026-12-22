import { RobotsTxtGenerator } from "@/components/features/robots-txt-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/robots-txt");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/robots-txt">
      <RobotsTxtGenerator />
    </ToolPageLayout>
  );
}