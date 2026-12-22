import { RegexTester } from "@/components/features/regex-tester";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/regex-tester");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/regex-tester">
      <RegexTester />
    </ToolPageLayout>
  );
}
