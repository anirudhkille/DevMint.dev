import { PasswordGenerator } from "@/components/features/password-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/password-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/password-generator">
      <PasswordGenerator />
    </ToolPageLayout>
  );
}
