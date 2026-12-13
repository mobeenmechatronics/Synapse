import { readFileSync } from "node:fs";
export const dynamic = "force-static";
export function GET() {
  return new Response(readFileSync("DEMO_GUIDE.md", "utf8"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": "attachment; filename=DEMO_GUIDE.md",
    },
  });
}
