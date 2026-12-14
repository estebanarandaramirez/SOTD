import { getLinkPreview } from "@/lib/link-preview";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = searchParams.next ?? null;
  const preview = await getLinkPreview(next);

  return <LoginForm next={next} preview={preview} />;
}
