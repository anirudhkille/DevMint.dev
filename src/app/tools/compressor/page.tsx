import { ImageCompressor } from "@/components/features/image-compressor";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/compressor");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/compressor">
      <ImageCompressor />
    </ToolPageLayout>
  );
}