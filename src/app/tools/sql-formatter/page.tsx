import { SqlFormatter } from "@/components/features/sql-formatter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/sql-formatter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/sql-formatter">
      <SqlFormatter />
    </ToolPageLayout>
  );
}
