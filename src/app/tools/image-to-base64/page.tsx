import { ImageToBase64 } from "@/components/features/image-to-base64";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/image-to-base64");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/image-to-base64">
      <ImageToBase64 />
    </ToolPageLayout>
  );
}
