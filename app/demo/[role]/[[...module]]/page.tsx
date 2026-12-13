import { redirect } from "next/navigation";
export default async function Legacy({
  params,
}: {
  params: Promise<{ module?: string[] }>;
}) {
  const parts = (await params).module;
  redirect(
    parts?.length
      ? "/" + parts.map(encodeURIComponent).join("/")
      : "/dashboard",
  );
}
