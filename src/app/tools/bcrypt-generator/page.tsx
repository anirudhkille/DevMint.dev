import { BcryptGenerator } from "@/components/features/bcrypt-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/bcrypt-generator");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/bcrypt-generator">
      <BcryptGenerator />
    </ToolPageLayout>
  );
}