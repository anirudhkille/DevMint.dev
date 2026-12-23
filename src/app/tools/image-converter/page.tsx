import { ImageConverter } from "@/components/features/image-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/image-converter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/image-converter">
      <ImageConverter />
    </ToolPageLayout>
  );
}
