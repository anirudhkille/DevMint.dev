import { LoremIpsumGenerator } from "@/components/features/lorem-ipsum-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/lorem-ipsum");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/lorem-ipsum">
      <LoremIpsumGenerator />
    </ToolPageLayout>
  );
}
