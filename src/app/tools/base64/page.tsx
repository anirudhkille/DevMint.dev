import { Base64Encoder } from "@/components/features/base64-encoder";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/base64");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/base64">
      <Base64Encoder />
    </ToolPageLayout>
  );
}