import { getLinkPreview } from "@/lib/link-preview";
import { SignupForm } from "./signup-form";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = searchParams.next ?? null;
  const preview = await getLinkPreview(next);

  return <SignupForm next={next} preview={preview} />;
}
