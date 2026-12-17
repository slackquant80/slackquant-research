import fs from "node:fs";
import path from "node:path";
import { parseBalancedEvidence } from "@/lib/balancedEvidence";
// Proposed host path. Exact rights approval and artifact hash verification must precede intake.
export function getBalancedEvidence(){
  return parseBalancedEvidence(JSON.parse(fs.readFileSync(path.join(process.cwd(),"public/data/systems/balanced-6040/model_state.json"),"utf8")),"public");
}
