import { JsonCsvConverter } from "@/components/features/json-csv-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/json-csv");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/json-csv">
      <JsonCsvConverter />
    </ToolPageLayout>
  );
}
