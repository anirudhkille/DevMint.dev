import { JwtDecoder } from "@/components/features/jwt-decoder";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/jwt-decoder");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/jwt-decoder">
      <JwtDecoder />
    </ToolPageLayout>
  );
}