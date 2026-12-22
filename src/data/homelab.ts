/**
 * Content for /homelab and the featured Homelab1 card on /.
 * Public page: no IPs, hostnames, ports, paths, usernames or compose details.
 */

export type RoadmapStatus = "done" | "in-progress" | "planned";

/** `value` + " " + `label` reads as the stat sentence verbatim. */
export interface HomelabStat {
  value: string;
  label: string;
}

export interface StackRow {
  layer: string;
  tool: string;
  why: string;
}

export interface Decision {
  title: string;
  body: string;
}

export interface IncidentField {
  label: string;
  text: string;
}

export interface Incident {
  id: string;
  title: string;
  fields: IncidentField[];
}

export interface RoadmapItem {
  name: string;
  detail?: string;
  status: RoadmapStatus;
}

export const HOMELAB_META = {
  href: "/homelab",
  title: "Homelab1 — Emilio Arango",
  description:
    "How I run a 2018 Mac mini like production: declarative config, monitoring, backups, and changes I can roll back.",
};

export const HOMELAB_HERO = {
  kicker: "Case study",
  title: "Homelab1: a 2018 Mac mini, run like production.",
  subtitle:
    "I built a small self-hosted platform for media, monitoring and automation to practice the operations discipline I use at work: declarative config, monitoring, backups, and changes I can roll back.",
};

export const HOMELAB_STATS: HomelabStat[] = [
  { value: "14", label: "containers running" },
  { value: "16", label: "health monitors" },
  { value: "12 TB", label: "mirrored storage (RAID 1)" },
  { value: "Weekly", label: "automated backups" },
  { value: "5-min", label: "external heartbeat" },
  { value: "Recovers unattended", label: "from a reboot in ~2 min" },
];

export const HOMELAB_ARCHITECTURE = {
  caption:
    "Internet to fiber router; a 10G link to the NAS (two 12 TB IronWolf drives in RAID 1) and a 1G link to the Homelab1 Mac mini running Docker, which reads its media library from the NAS. A UPS powers the router, the NAS and the mini.",
};

export const HOMELAB_STACK: StackRow[] = [
  {
    layer: "Runtime",
    tool: "Docker Compose, one project per stack",
    why: "A failure stays inside its own stack, and each stack can be redeployed on its own",
  },
  {
    layer: "Media",
    tool: "Plex + Jellyfin",
    why: "Serves my Blu-ray collection; Jellyfin is the open-source fallback",
  },
  {
    layer: "Storage",
    tool: "UGREEN 4-bay NAS, 2 × 12 TB Seagate IronWolf in RAID 1 (Btrfs)",
    why: "A mirror survives a dead drive; drives bought from two stores to split batches; two free bays to grow into RAID 5",
  },
  {
    layer: "Monitoring",
    tool: "Uptime Kuma, Prometheus, Grafana",
    why: "Service health, metrics and history",
  },
  {
    layer: "Alerting",
    tool: "Discord bot + healthchecks.io",
    why: "Container, disk, RAID and UPS alerts reach me in a channel I actually watch",
  },
  {
    layer: "Power",
    tool: "CyberPower UPS",
    why: "Rides out short drops; the NAS and the mini shut themselves down in a longer one",
  },
  {
    layer: "Access",
    tool: "Tailscale",
    why: "Remote admin stays off the public internet; Plex streaming is the one deliberate exception",
  },
  {
    layer: "Config",
    tool: "Private Git repo",
    why: "The repo is the source of truth for the box",
  },
];

export const HOMELAB_DECISIONS: Decision[] = [
  {
    title: "No auto-deploy.",
    body: "Changes go out from my workstation over SSH, one stack at a time, as a dry run by default. The server holds no Git credentials. Tradeoff: slower than CI, and nothing changes without my approval.",
  },
  {
    title: "A heartbeat that can't lie.",
    body: "Every 5 minutes a cron job pings an external service, but only if local monitoring answers. If the box, the network or the monitor dies, I get paged from outside. A watchdog running on the box it watches can't report its own death.",
  },
  {
    title: "One door, opened on purpose.",
    body: "Remote admin stays on Tailscale. Plex is the only service I made reachable from the internet, because remote streaming needed a direct connection. It requires a signed-in account, mine has two-factor authentication, and Plex can read the library but not change it. I re-tested from outside afterwards: Plex answered, and every other port I tested was closed. Tradeoff: I now have to keep Plex patched promptly.",
  },
  {
    title: "Monitors tiered by impact.",
    body: "Every check is tagged critical, standard or family-facing, so I know what's actually urgent when something goes red.",
  },
  {
    title: "Backups with rotation.",
    body: "Weekly jobs stop the affected containers for a moment, archive config and data, and keep the last four. A daily, encrypted copy now goes to the NAS, which pulls it read-only, and a restore drill from that copy has passed.",
  },
  {
    title: "Trust the drives before the data.",
    body: "Each NAS drive passed a full SMART test and a health check before it held anything, so a bad one could go back as a return, not a warranty claim. The NAS can't scrub a RAID 1 pool, so Btrfs checksums every read and repairs from the mirror, backed by monthly SMART checks and restore drills.",
  },
  {
    title: "Built to recover unattended.",
    body: "Container restart policies brought the full stack back in about 2 minutes after a planned reboot, with no hands on it. A real power drop was less kind: it lasted a couple of seconds, and the mini stayed off until I pressed the button. Auto-restart alone wasn't enough, so I added a daily scheduled power-on, then a UPS.",
  },
  {
    title: "Power loss is a sequence.",
    body: "The UPS reports to the NAS, and the mini checks it every 15 seconds. After 4 minutes on battery the mini schedules its own power-on and shuts down cleanly; the NAS follows at 5. It's deployed and armed, but I haven't tested it in a real outage yet.",
  },
  {
    title: "Secrets out of the repo.",
    body: "Credentials live in .env files, outside the repo.",
  },
];

export const HOMELAB_INCIDENTS: Incident[] = [
  {
    id: "dns",
    title: "The DNS outage",
    fields: [
      {
        label: "What happened",
        text: "An update to my Pi-hole (network DNS) broke resolution for the whole house.",
      },
      {
        label: "Impact",
        text: "Total network outage; recovering meant removing it and resetting network settings.",
      },
      {
        label: "Root cause",
        text: "A single point of failure. Every device depended on one DNS box, with no fallback.",
      },
      {
        label: "What I changed",
        text: "The redesign keeps DNS isolated from the rest of the lab, puts a fallback resolver in place, and was written and reviewed as a plan before anything was deployed.",
      },
    ],
  },
  {
    id: "plex-database",
    title: "The database that broke twice",
    fields: [
      {
        label: "What happened",
        text: "Plex's library database corrupted during a scan. I restored a known-good copy, and it corrupted again about a minute after the first writes.",
      },
      {
        label: "Impact",
        text: "An evening of a broken Plex library. The media files and every other service were unaffected.",
      },
      {
        label: "Root cause",
        text: "Suspected, not confirmed: SQLite's write-ahead log on a folder shared between macOS and Docker's VM. Reading the live database from the host may have contributed to the first failure.",
      },
      {
        label: "What I changed",
        text: "Plex's config now lives on a native Docker volume, and the backup job was reworked to match. Live databases are no longer opened from the host. The restored copy passed its integrity check.",
      },
    ],
  },
];

export const HOMELAB_ROADMAP: RoadmapItem[] = [
  {
    name: "NAS storage",
    detail: "RAID 1 mirror on two health-checked 12 TB drives",
    status: "done",
  },
  {
    name: "Backups off the box",
    detail: "Daily encrypted copy to the NAS; restore drill passed",
    status: "done",
  },
  {
    name: "NAS migration",
    detail: "Media library on the NAS; containers stay on the mini",
    status: "done",
  },
  {
    name: "UPS + graceful shutdown",
    detail: "Deployed and armed; not yet tested in a real outage",
    status: "done",
  },
  { name: "Isolated Pi-hole with failover DNS", status: "planned" },
  { name: "Mini rack", status: "planned" },
  { name: "Home Assistant", status: "planned" },
  { name: "UniFi networking", status: "planned" },
];

export const ROADMAP_STATUS_LABEL: Record<RoadmapStatus, string> = {
  done: "Done",
  "in-progress": "In progress",
  planned: "Planned",
};

export const HOMELAB_FOOTER_LINE =
  "Config lives in a private repository. Happy to walk through the architecture in an interview.";

export const HOMELAB_CARD = {
  title: "Homelab1",
  summary: "A self-hosted platform run like production.",
  stats: "14 containers · 16 health monitors · 12\u00a0TB RAID\u00a01 NAS",
  tags: ["Docker", "Monitoring", "Storage", "Networking"],
  linkLabel: "Read the case study",
  href: "/homelab",
};
