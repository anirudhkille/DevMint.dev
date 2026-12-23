import { CronParser } from "@/components/features/cron-parser";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/cron-parser");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/cron-parser">
      <CronParser />
    </ToolPageLayout>
  );
}
