import { UuidGenerator } from "@/components/features/uuid-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/uuid-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/uuid-generator">
      <UuidGenerator />
    </ToolPageLayout>
  );
}