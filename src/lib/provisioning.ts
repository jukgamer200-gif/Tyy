import { randomBytes } from "crypto";

/**
 * REXACLOUD infrastructure provisioning abstraction.
 *
 * A server is NEVER marked as running until a real provider confirms that the
 * workload exists. The demo/simulated provider exists so the ordering flow can
 * be exercised end-to-end in development; it is only active when
 * REXA_PROVIDER=simulated is set explicitly, and every simulation is flagged
 * `simulated: true` in API responses and audit logs.
 *
 * Production: set REXA_PROVIDER=pterodactyl (game/discord) or REXA_PROVIDER=kvm-http
 * and provide the matching credentials. Without them the order stays `paid` and the
 * server stays `awaiting_provider` — it is never silently fabricated as running.
 */

export interface ProvisionRequest {
  instanceId: string;
  planCode: string;
  planName: string;
  category: string;
  osOrSoftware: string;
  hostname: string;
  location: string;
  ownerEmail: string;
  cpuSpecs: string;
  ramSpecs: string;
  storageSpecs: string;
}

export interface ProvisionResult {
  status: "provisioned" | "awaiting_provider" | "failed";
  provider: string;
  simulated: boolean;
  ipAddress?: string | null;
  ipv6Address?: string | null;
  providerRef?: string | null;
  message: string;
}

export interface Provisioner {
  name: string;
  provision(req: ProvisionRequest): Promise<ProvisionResult>;
}

const unconfiguredProvisioner: Provisioner = {
  name: "unconfigured",
  async provision(_req) {
    return {
      status: "awaiting_provider",
      provider: "unconfigured",
      simulated: false,
      ipAddress: null,
      ipv6Address: null,
      providerRef: null,
      message:
        "Order is paid and queued, but no infrastructure provider is configured for this environment. " +
        "Set REXA_PROVIDER=pterodactyl or REXA_PROVIDER=kvm-http with credentials to provision for real.",
    };
  },
};

const simulatedProvisioner: Provisioner = {
  name: "simulated",
  async provision(req) {
    const octet = () => Math.floor(20 + Math.random() * 200);
    const ip = `185.244.${octet()}.${octet()}`;
    return {
      status: "provisioned",
      provider: "simulated",
      simulated: true,
      ipAddress: ip,
      ipv6Address: null,
      providerRef: `sim-${randomBytes(8).toString("hex")}`,
      message: `SIMULATED provisioning for ${req.instanceId}. No real infrastructure was created.`,
    };
  },
};

/**
 * Pterodactyl Application API provisioner (game/Discord workloads).
 * Requires: PTERODACTYL_URL, PTERODACTYL_APP_API_KEY, PTERODACTYL_EGG_ID,
 * PTERODACTYL_NODE_ID, PTERODACTYL_ALLOCATION_ID, PTERODACTYL_USER_ID.
 * Implements the documented Application API; untested here without credentials.
 */
function pterodactylProvisioner(): Provisioner {
  const baseUrl = process.env.PTERODACTYL_URL?.replace(/\/$/, "");
  const key = process.env.PTERODACTYL_APP_API_KEY;
  const egg = process.env.PTERODACTYL_EGG_ID;
  const nodeId = process.env.PTERODACTYL_NODE_ID;
  const allocationId = process.env.PTERODACTYL_ALLOCATION_ID;
  const userId = process.env.PTERODACTYL_USER_ID;
  const configured = Boolean(baseUrl && key && egg && nodeId && allocationId && userId);

  return {
    name: "pterodactyl",
    async provision(req) {
      if (!configured) {
        return unconfiguredProvisioner.provision(req);
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15_000);
      try {
        const res = await fetch(`${baseUrl}/api/application/servers`, {
          method: "POST",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            Accept: "Application/vnd.pterodactyl.v1+json",
          },
          body: JSON.stringify({
            name: req.hostname,
            user: Number(userId),
            egg: Number(egg),
            docker_image: "ghcr.io/pterodactyl/yolks:java_21",
            startup: "java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar server.jar",
            environment: { SERVER_MEMORY: "1024", P_SERVER_UUID: req.instanceId },
            limits: { memory: 1024, swap: 0, disk: 5120, io: 500, cpu: 100 },
            feature_limits: { databases: 0, backups: 1, allocations: 1 },
            allocation: { default: Number(allocationId) },
          }),
        });
        if (!res.ok) {
          const body = await res.text().catch(() => "");
          return {
            status: "failed",
            provider: "pterodactyl",
            simulated: false,
            message: `Pterodactyl rejected the request (HTTP ${res.status}): ${body.slice(0, 300)}`,
          };
        }
        const data = (await res.json()) as { attributes?: { id?: number; uuid?: string } };
        return {
          status: "provisioned",
          provider: "pterodactyl",
          simulated: false,
          ipAddress: null, // allocations resolve asynchronously in Pterodactyl; do not fabricate one
          ipv6Address: null,
          providerRef: data?.attributes?.uuid ?? (data?.attributes?.id != null ? String(data.attributes.id) : null),
          message: "Pterodactyl accepted the server creation request; allocation IP resolves via the panel.",
        };
      } catch (err) {
        return {
          status: "failed",
          provider: "pterodactyl",
          simulated: false,
          message: `Pterodactyl request failed: ${err instanceof Error ? err.message : "unknown error"}`,
        };
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}

/**
 * Generic KVM hypervisor HTTP provisioner (VPS/VDS/dedicated workloads).
 * Requires REXA_KVM_API_URL and REXA_KVM_API_TOKEN.
 */
function kvmHttpProvisioner(): Provisioner {
  const apiUrl = process.env.REXA_KVM_API_URL?.replace(/\/$/, "");
  const token = process.env.REXA_KVM_API_TOKEN;
  const configured = Boolean(apiUrl && token);

  return {
    name: "kvm-http",
    async provision(req) {
      if (!configured) {
        return unconfiguredProvisioner.provision(req);
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15_000);
      try {
        const res = await fetch(`${apiUrl}/v1/servers`, {
          method: "POST",
          signal: controller.signal,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: req.planCode,
            hostname: req.hostname,
            os_image: req.osOrSoftware,
            location: req.location,
            external_id: req.instanceId,
          }),
        });
        if (!res.ok) {
          const body = await res.text().catch(() => "");
          return {
            status: "failed",
            provider: "kvm-http",
            simulated: false,
            message: `KVM API rejected the request (HTTP ${res.status}): ${body.slice(0, 300)}`,
          };
        }
        const data = (await res.json()) as { ip_address?: string; ipv6?: string; id?: string };
        if (!data.ip_address) {
          return {
            status: "awaiting_provider",
            provider: "kvm-http",
            simulated: false,
            providerRef: data.id ?? null,
            message: "Hypervisor accepted the job but has not assigned an IP yet.",
          };
        }
        return {
          status: "provisioned",
          provider: "kvm-http",
          simulated: false,
          ipAddress: data.ip_address,
          ipv6Address: data.ipv6 ?? null,
          providerRef: data.id ?? null,
          message: "Hypervisor confirmed provisioning.",
        };
      } catch (err) {
        return {
          status: "failed",
          provider: "kvm-http",
          simulated: false,
          message: `KVM API request failed: ${err instanceof Error ? err.message : "unknown error"}`,
        };
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}

export function getProvisioner(category: string): Provisioner {
  const setting = (process.env.REXA_PROVIDER || "unconfigured").toLowerCase();
  if (setting === "simulated") return simulatedProvisioner;
  if (setting === "pterodactyl") return pterodactylProvisioner();
  if (setting === "kvm-http") return kvmHttpProvisioner();
  // Category-aware defaults when a provider is configured implicitly
  if (setting === "auto") {
    return category === "minecraft" || category === "game" || category === "discord"
      ? pterodactylProvisioner()
      : kvmHttpProvisioner();
  }
  return unconfiguredProvisioner;
}

// ---------------------------------------------------------------------------
// Power / lifecycle actions
// ---------------------------------------------------------------------------

export type PowerAction = "start" | "stop" | "restart" | "reinstall" | "mitigate_ddos";

export interface PowerResult {
  ok: boolean;
  simulated: boolean;
  provider: string;
  /** Recommended post-action status for the instance. Undefined when ok=false. */
  resultingStatus?: "running" | "stopped" | "restarting";
  message: string;
}

/**
 * Sends a power/lifecycle action to the provider that owns the instance.
 * Never flips local state when the provider did not accept the action.
 */
export async function sendPowerAction(
  server: { instanceId: string; category: string; provider: string; providerRef: string | null },
  action: PowerAction
): Promise<PowerResult> {
  const setting = (process.env.REXA_PROVIDER || "unconfigured").toLowerCase();

  if (setting === "simulated" || server.provider === "simulated") {
    return {
      ok: true,
      simulated: true,
      provider: "simulated",
      resultingStatus: action === "stop" ? "stopped" : "running",
      message: `SIMULATED ${action} accepted for ${server.instanceId}. No real infrastructure was touched.`,
    };
  }

  if (setting === "kvm-http" && server.provider === "kvm-http" && server.providerRef) {
    const apiUrl = process.env.REXA_KVM_API_URL?.replace(/\/$/, "");
    const token = process.env.REXA_KVM_API_TOKEN;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const res = await fetch(`${apiUrl}/v1/servers/${encodeURIComponent(server.providerRef)}/power`, {
        method: "POST",
        signal: controller.signal,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return {
          ok: false,
          simulated: false,
          provider: "kvm-http",
          message: `Hypervisor rejected ${action} (HTTP ${res.status}): ${body.slice(0, 200)}`,
        };
      }
      return {
        ok: true,
        simulated: false,
        provider: "kvm-http",
        resultingStatus: action === "stop" ? "stopped" : "running",
        message: `Hypervisor accepted ${action}.`,
      };
    } catch (err) {
      return {
        ok: false,
        simulated: false,
        provider: "kvm-http",
        message: `Hypervisor request failed: ${err instanceof Error ? err.message : "unknown error"}`,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  if (setting === "pterodactyl" || server.provider === "pterodactyl") {
    return {
      ok: false,
      simulated: false,
      provider: "pterodactyl",
      message:
        "Power actions for Pterodactyl workloads are performed in the Pterodactyl panel (or via a client API key). This deployment has no client key configured, so no action was sent and no state was changed.",
    };
  }

  return {
    ok: false,
    simulated: false,
    provider: "unconfigured",
    message:
      "No infrastructure provider is configured for this environment. No action was sent and no state was changed. Set REXA_PROVIDER and provider credentials to enable power actions.",
  };
}
