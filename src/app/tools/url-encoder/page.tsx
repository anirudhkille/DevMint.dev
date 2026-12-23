import { UrlEncoderDecoder } from "@/components/features/url-encoder";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/url-encoder");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/url-encoder">
      <UrlEncoderDecoder />
    </ToolPageLayout>
  );
}
