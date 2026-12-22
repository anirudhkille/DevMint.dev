import { ColorPaletteGenerator } from "@/components/features/color-palette";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/color-palette");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/color-palette">
      <ColorPaletteGenerator />
    </ToolPageLayout>
  );
}