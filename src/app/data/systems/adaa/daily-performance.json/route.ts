import { getAdaaDailyDisplay } from "@/lib/completedDailyEvidence";
export const dynamic = "force-static";
export function GET(){return Response.json(getAdaaDailyDisplay());}
