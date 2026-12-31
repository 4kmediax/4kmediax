// Lists every business decision that still blocks launch. Exits 1 if any remain.
import { campaign, extras, projects, terms } from "../src/config/campaign.ts";
import { faqs } from "../src/config/content.ts";

const open = [
  ...Object.entries(terms).filter(([, v]) => v === null).map(([k]) => `Undecided term: ${k}`),
  ...faqs.filter((f) => f.pending).map((f) => `FAQ needs an approved answer: ${f.q}`),
  ...(campaign.legalApproved ? [] : ["Terms, Privacy Policy and Guidelines are not approved (campaign.legalApproved)"]),
  ...(campaign.policyVersion.includes("draft") ? ["campaign.policyVersion is still a draft version"] : []),
];
const info = [
  ...extras.filter((e) => !e.approved).map((e) => `Hidden until approved: ${e.label}`),
  ...(projects.length ? [] : ["Portfolio section is hidden: no verified projects in the config"]),
];

console.log(open.length ? `Needs a decision before launch (${open.length}):` : "All campaign terms are approved.");
open.forEach((l) => console.log(`  - ${l}`));
if (info.length) console.log("\nFor information:\n" + info.map((l) => `  - ${l}`).join("\n"));
process.exitCode = open.length ? 1 : 0;
