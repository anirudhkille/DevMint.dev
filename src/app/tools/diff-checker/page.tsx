import { DiffChecker } from "@/components/features/diff-checker";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/diff-checker");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/diff-checker">
      <DiffChecker />
    </ToolPageLayout>
  );
}
