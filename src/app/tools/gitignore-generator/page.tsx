import { GitignoreGenerator } from "@/components/features/gitignore-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/gitignore-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/gitignore-generator">
      <GitignoreGenerator />
    </ToolPageLayout>
  );
}
