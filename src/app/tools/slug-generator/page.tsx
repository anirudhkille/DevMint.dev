import { SlugGenerator } from "@/components/features/slug-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/slug-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/slug-generator">
      <SlugGenerator />
    </ToolPageLayout>
  );
}
