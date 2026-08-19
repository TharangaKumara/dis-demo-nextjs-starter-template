import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

export type SeedRow = Record<string, string>;

export type SeedDashboard = {
  specs: { title: string; version: string; operations: string[] }[];
  organizations: SeedRow[];
  nicRecords: SeedRow[];
  notifications: SeedRow[];
  registeredChildren: SeedRow[];
  transactions: SeedRow[];
  merchants: SeedRow[];
};

const root = path.join(process.cwd(), "openAPI");

function parseCsv(value: string): SeedRow[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    const next = value[index + 1];
    if (character === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      row.push(cell);
      if (row.some((item) => item.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  const [headers, ...records] = rows;
  return records.map((record) =>
    Object.fromEntries(
      (headers ?? []).map((header, index) => [header, record[index] ?? ""]),
    ),
  );
}

function readRows(folder: string, file: string) {
  return parseCsv(
    readFileSync(path.join(root, "seed-data", folder, file), "utf8"),
  );
}

function readSpec(file: string) {
  const source = readFileSync(path.join(root, file), "utf8");
  return {
    title: source.match(/title:\s*(.+)/)?.[1]?.trim() ?? file,
    version: source.match(/version:\s*([\d.]+)/)?.[1]?.trim() ?? "1.0.0",
    operations: [...source.matchAll(/summary:\s*(.+)/g)].map((match) =>
      match[1].trim(),
    ),
  };
}

export function getSeedDashboard(): SeedDashboard {
  const organizations = readRows(
    "DRP Identity Data Services",
    "organizations.csv",
  ).map((organization) =>
    Object.fromEntries(
      Object.entries(organization).filter(([key]) => key !== "clientSecret"),
    ),
  );

  return {
    specs: [
      readSpec("drp-identity-data-services-v1-0-0.yaml"),
      readSpec(
        "ministry-of-health-interoperability-api-birth-registration.yaml",
      ),
      readSpec("payment-sandbox-api.yaml"),
    ],
    organizations,
    nicRecords: readRows("DRP Identity Data Services", "nic_records.csv"),
    notifications: readRows("Birth Registration", "birth_notifications.csv"),
    registeredChildren: readRows(
      "Birth Registration",
      "registered_children.csv",
    ),
    transactions: readRows("Payments", "transactions.csv"),
    merchants: readRows("Payments", "merchants.csv"),
  };
}
