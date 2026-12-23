import { EnvGenerator } from "@/components/features/env-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/env-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/env-generator">
      <EnvGenerator />
    </ToolPageLayout>
  );
}
