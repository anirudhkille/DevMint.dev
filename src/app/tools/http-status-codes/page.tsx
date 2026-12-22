import { HttpStatusCodes } from "@/components/features/http-status-codes";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/http-status-codes");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/http-status-codes">
      <HttpStatusCodes />
    </ToolPageLayout>
  );
}