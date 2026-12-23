import { TimestampConverter } from "@/components/features/timestamp-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/timestamp-converter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/timestamp-converter">
      <TimestampConverter />
    </ToolPageLayout>
  );
}
