// One-off data correction: bring seeded engineering_audits rows in line with committed evidence.
import pg from "pg";
const { Client } = pg;
const url = process.env.DATABASE_URL;
const client = new Client({ connectionString: url });
await client.connect();

const pseudo = `uint32_t calculate_ddos_mitigation_score(uint32_t pps,uint32_t syn_ratio,uint32_t bpf_drop_rate)

{
  int iVar1;
 
                    /* Unresolved local var: uint32_t base@[???]
                       Unresolved local var: uint32_t penalty@[???] */
  iVar1 = (pps / 1000) * 3;
  if (0x50 < bpf_drop_rate) {
    iVar1 = iVar1 + 500;
  }
  return iVar1 + syn_ratio * 0xc;
}`;

const ghidraDetails = {
  ghidraInstallDir: "/usr/local/ghidra_12.2_PUBLIC",
  javaVersion: "OpenJDK Temurin-25.0.5.1+2 LTS",
  headlessCommand: "analyzeHeadless /tmp/ghidra-test/project RexaCloudAudit -import rexacloud_node_agent -overwrite",
  decompiledProcedure: "calculate_ddos_mitigation_score",
  unverifiedProcedures: ["verify_kvm_hypervisor_token", "main"],
  evidenceFile: "engineering/ghidra/rea-ghidra-decompile-evidence.json",
  pseudocode: pseudo,
};

const multiDetails = {
  manifestPath: "engineering/multi-agent/team-manifest.json",
  orchestratorPath: "engineering/multi-agent/orchestrator.mjs",
  agentsCount: 11,
  stagesCount: 4,
  independentVerification: false,
};

const r1 = await client.query(
  `UPDATE engineering_audits SET
     summary = $1,
     details_json = $2
   WHERE audit_code = 'GHIDRA-ELF-002'`,
  [
    "Headless Ghidra 12.2 (OpenJDK 25.0.5.1) imported and analyzed the rexacloud_node_agent x86_64 ELF; REA procedure_pseudo_code decompiled calculate_ddos_mitigation_score. verify_kvm_hypervisor_token has no decompile evidence on disk and is NOT claimed as verified.",
    JSON.stringify(ghidraDetails),
  ]
);

const r2 = await client.query(
  `UPDATE engineering_audits SET
     engine = $1, evidence_id = $2, sha256 = $3, status = $4, summary = $5, details_json = $6
   WHERE audit_code = 'MULTI-AGENT-003'`,
  [
    "Multi-Agent Task Board (workspace artifacts)",
    "team-manifest.json (committed workspace artifact)",
    "see git history of engineering/multi-agent/team-manifest.json",
    "RECORDED",
    "Task board records 11 planned agent roles across 4 stages. Agent completion flags in team-manifest.json are self-reported by the build pipeline and are NOT independently verified by REA/Ghidra; only the REA- and Ghidra-linked audits carry verified evidence.",
    JSON.stringify(multiDetails),
  ]
);

console.log("updated rows:", r1.rowCount, r2.rowCount);
await client.end();
