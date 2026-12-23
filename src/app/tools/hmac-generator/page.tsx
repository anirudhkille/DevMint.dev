import { HmacGenerator } from "@/components/features/hmac-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/hmac-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/hmac-generator">
      <HmacGenerator />
    </ToolPageLayout>
  );
}
