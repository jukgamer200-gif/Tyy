import { NextResponse } from "next/server";
import { db } from "@/db";
import { engineeringAudits } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { desc } from "drizzle-orm";
import fs from "fs";
import os from "os";
import path from "path";
import { execSync } from "child_process";
import { randomBytes } from "crypto";

const rootDir = process.cwd();

const readSafe = (relPath: string) => {
  try {
    return fs.readFileSync(path.join(/*turbopackIgnore: true*/ rootDir, relPath), "utf8");
  } catch {
    return "";
  }
};

const readJsonSafe = (relPath: string) => {
  const raw = readSafe(relPath);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

function engineeringEnvironment() {
  const doctor = readJsonSafe("engineering/rea/rea-doctor.json");
  const ghidra = doctor?.providerInspections?.find?.(
    (p: { id?: string }) => p?.id === "ghidra"
  );
  const ghidraCheck = (name: string) =>
    ghidra?.checks?.find?.((c: { name?: string }) => c?.name === name)?.detail ?? null;
  return {
    nodeVersion: process.version,
    platform: `${os.type()} ${os.release()} ${os.arch()}`,
    reaVersion:
      doctor?.identity?.cli_package_version != null
        ? `${doctor.identity.cli_package_version} (/usr/local/bin/rea)`
        : "unknown — see engineering/rea/rea-doctor.json",
    reaDoctorHealthy: Boolean(doctor?.healthy),
    ghidraVersion: ghidraCheck("version") ?? "unknown — see engineering/rea/rea-doctor.json",
    javaVersion: ghidraCheck("java") ?? "unknown — see engineering/rea/rea-doctor.json",
  };
}

export async function GET() {
  try {
    await ensureSeeded();
    const audits = await db
      .select()
      .from(engineeringAudits)
      .orderBy(desc(engineeringAudits.createdAt));

    const teamManifest = readJsonSafe("engineering/multi-agent/team-manifest.json");
    const ghidraEvidence = readJsonSafe("engineering/ghidra/rea-ghidra-decompile-evidence.json");
    const novaEvidence = readJsonSafe("engineering/rea/nova-js-graph-evidence.json");
    const headlessLog = readSafe("engineering/ghidra/headless.log");
    const ghidraSource = readSafe("engineering/ghidra/rexacloud_node_agent.c");

    const docs = {
      "reference-analysis.md": readSafe("reference-analysis.md"),
      "design-system.md": readSafe("design-system.md"),
      "component-inventory.md": readSafe("component-inventory.md"),
      "interaction-map.md": readSafe("interaction-map.md"),
      "responsive-specification.md": readSafe("responsive-specification.md"),
    };

    return NextResponse.json({
      status: "ok",
      environment: engineeringEnvironment(),
      audits,
      teamManifest,
      ghidra: {
        sourceCode: ghidraSource,
        headlessLogTail: headlessLog ? headlessLog.split("\n").slice(-25).join("\n") : null,
        decompileEvidence: ghidraEvidence,
      },
      rea: {
        novaGraphEvidence: novaEvidence,
        doctor: readJsonSafe("engineering/rea/rea-doctor.json"),
      },
      docs,
    });
  } catch (error) {
    console.error("engineering GET error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to load engineering telemetry." },
      { status: 500 }
    );
  }
}

const ALLOWED_PROCEDURES = [
  "calculate_ddos_mitigation_score",
  "verify_kvm_hypervisor_token",
  "main",
] as const;
type Procedure = (typeof ALLOWED_PROCEDURES)[number];

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const body = await request.json().catch(() => null);
    const requested = typeof body?.procedure === "string" ? body.procedure : "";
    if (!ALLOWED_PROCEDURES.includes(requested as Procedure)) {
      return NextResponse.json(
        {
          status: "error",
          message: `procedure must be one of: ${ALLOWED_PROCEDURES.join(", ")}`,
        },
        { status: 400 }
      );
    }
    const safeProc = requested as Procedure;

    // --- Real probe execution: compile the committed source, run the binary. ---
    const sourcePath = path.join(/*turbopackIgnore: true*/ rootDir, "engineering/ghidra/rexacloud_node_agent.c");
    const binPath = path.join(
      os.tmpdir(),
      `rexacloud_node_agent_${process.pid}_${randomBytes(4).toString("hex")}`
    );
    let probeOutput: string;
    try {
      execSync(`gcc -O2 -o "${binPath}" "${sourcePath}"`, { timeout: 20_000, stdio: ["ignore", "pipe", "pipe"] });
      probeOutput = execSync(`"${binPath}" REXA-KVM-RYZEN9-9950X`, {
        timeout: 5_000,
        stdio: ["ignore", "pipe", "pipe"],
      })
        .toString()
        .trim();
    } catch (err) {
      // Honest failure: record nothing as verified, report the failure.
      await db.insert(engineeringAudits).values({
        auditCode: `AUDIT-FAIL-${randomBytes(3).toString("hex").toUpperCase()}`,
        engine: "gcc probe execution",
        targetName: `rexacloud_node_agent :: ${safeProc}()`,
        targetType: "elf-x86_64",
        evidenceId: "none",
        sha256: "none",
        status: "FAILED",
        summary: `Probe build/run failed: ${err instanceof Error ? err.message : "unknown error"}`,
        detailsJson: { procedure: safeProc, stage: "compile-or-run" },
      });
      return NextResponse.json(
        { status: "error", message: "Failed to compile/run the node agent probe. See engineering audit log." },
        { status: 502 }
      );
    } finally {
      try {
        fs.unlinkSync(binPath);
      } catch {
        // temp cleanup best-effort
      }
    }

    // --- Decompile evidence: only what REA actually produced. ---
    const evidence = readJsonSafe("engineering/ghidra/rea-ghidra-decompile-evidence.json");
    const evidenceProcedure: string | null =
      typeof evidence?.normalized_result === "string" &&
      evidence.normalized_result.includes("calculate_ddos_mitigation_score")
        ? "calculate_ddos_mitigation_score"
        : null;
    const verified = evidenceProcedure === safeProc;

    const auditCode = `AUDIT-${randomBytes(4).toString("hex").toUpperCase()}`;
    const details = {
      procedure: safeProc,
      probeExecutionOutput: probeOutput,
      probeSource: "compiled at request time from engineering/ghidra/rexacloud_node_agent.c (gcc -O2)",
      decompileEvidenceFile: verified ? "engineering/ghidra/rea-ghidra-decompile-evidence.json" : null,
      pseudocode: verified ? evidence.normalized_result : null,
    };

    const [createdAudit] = await db
      .insert(engineeringAudits)
      .values({
        auditCode,
        engine: verified
          ? "REA procedure_pseudo_code (Ghidra 12.2 provider) + gcc probe"
          : "gcc probe only (no decompile evidence for this procedure)",
        targetName: `rexacloud_node_agent :: ${safeProc}()`,
        targetType: "elf-x86_64",
        evidenceId: verified ? evidence.evidence_id : "none",
        sha256: verified ? (evidence?.subject?.identity?.sha256 ?? "unknown") : "unknown",
        status: verified ? "VERIFIED" : "UNVERIFIED",
        summary: verified
          ? `Decompiled procedure '${safeProc}' matches REA evidence ${evidence.evidence_id}; probe output: ${probeOutput}`
          : `No REA/Ghidra decompile evidence on disk for '${safeProc}'. Only a compile-and-run probe was executed (output: ${probeOutput}). This is NOT a decompile verification.`,
        detailsJson: details,
      })
      .returning();

    return NextResponse.json({
      status: "ok",
      audit: createdAudit,
      pseudocode: details.pseudocode,
      probeExecutionOutput: probeOutput,
      verified,
    });
  } catch (error) {
    console.error("engineering POST error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to run audit." },
      { status: 500 }
    );
  }
}
