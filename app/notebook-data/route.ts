import { bundle } from "@/lib/bundle";
export function GET() {
  return Response.json(bundle);
}
