import { WordCounter } from "@/components/features/word-counter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/word-counter");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/word-counter">
      <WordCounter />
    </ToolPageLayout>
  );
}
