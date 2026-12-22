import { CurlToCode } from "@/components/features/curl-to-code";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/curl-to-code");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/curl-to-code">
      <CurlToCode />
    </ToolPageLayout>
  );
}
