"use client";

import { useState } from "react";
import type { SeedDashboard, SeedRow } from "@/lib/seed-dashboard";

type View = "overview" | "identity" | "births" | "payments";

const views: {
  id: View;
  label: string;
  count: (data: SeedDashboard) => number;
}[] = [
  { id: "overview", label: "Overview", count: () => 0 },
  {
    id: "identity",
    label: "Identity",
    count: (data) => data.nicRecords.length,
  },
  {
    id: "births",
    label: "Birth registry",
    count: (data) => data.notifications.length,
  },
  {
    id: "payments",
    label: "Payments",
    count: (data) => data.transactions.length,
  },
];

function initials(value: string) {
  return value
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Status({ value }: { value: string }) {
  const tone =
    value.includes("REGISTERED") || value === "ACTIVE"
      ? "status-good"
      : "status-warn";
  return (
    <span className={`status ${tone}`}>
      <i />
      {value.replaceAll("_", " ")}
    </span>
  );
}

function Table({
  rows,
  columns,
}: {
  rows: SeedRow[];
  columns: { key: string; label: string }[];
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? `${row.transactionId}-${index}`}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.key === "status" || column.key === "nicStatus" ? (
                    <Status value={row[column.key]} />
                  ) : column.key === "fullNameEnglish" ? (
                    <span className="person">
                      <b>{initials(row[column.key])}</b>
                      {row[column.key]}
                    </span>
                  ) : (
                    row[column.key] || "-"
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Dashboard({ data }: { data: SeedDashboard }) {
  const [view, setView] = useState<View>("overview");
  const [query, setQuery] = useState("");
  const filter = (rows: SeedRow[]) =>
    rows.filter((row) =>
      Object.values(row).some((value) =>
        value.toLowerCase().includes(query.toLowerCase()),
      ),
    );
  const totalPayments = data.transactions.reduce(
    (sum, row) => sum + Number(row.amount),
    0,
  );
  const activeOrganizations = data.organizations.filter(
    (row) => row.active === "true",
  ).length;
  const selected =
    data.specs[view === "identity" ? 0 : view === "births" ? 1 : 2];

  return (
    <div className="console-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">D</span>
          <div>
            <strong>DIS control</strong>
            <small>Sandbox console</small>
          </div>
        </div>
        <div className="workspace">
          <span className="eyebrow">Workspace</span>
          <strong>Integration Lab</strong>
          <span className="workspace-dot">
            <i /> Seed environment
          </span>
        </div>
        <nav aria-label="Primary navigation">
          {views.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "nav-item active" : "nav-item"}
              onClick={() => setView(item.id)}
            >
              <span>{item.label}</span>
              {item.count(data) > 0 && <em>{item.count(data)}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className="eyebrow">Source</span>
          <p>
            OpenAPI specifications
            <br />+ local seed data
          </p>
          <span className="version">v1.0.0 / STAGING</span>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">Digital Integration Sandbox</span>
            <h1>
              {view === "overview"
                ? "Good morning, operator."
                : views.find((item) => item.id === view)?.label}
            </h1>
          </div>
          <div className="top-actions">
            <label className="search">
              <span>⌕</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search records"
                aria-label="Search records"
              />
            </label>
            <button className="avatar" aria-label="Operator profile">
              OP
            </button>
          </div>
        </header>
        {view === "overview" ? (
          <>
            <section className="intro">
              <div>
                <p className="eyebrow coral">Live seed snapshot</p>
                <h2>
                  One view across
                  <br />
                  <em>three public services.</em>
                </h2>
                <p className="intro-copy">
                  A clear read on the data moving through your sandbox
                  integrations.
                </p>
              </div>
              <div className="date-chip">
                <span>LAST REFRESH</span>
                <strong>19 AUG 2026</strong>
                <small>09:42:16 +05:30</small>
              </div>
            </section>
            <section className="metric-grid">
              <div className="metric">
                <span>Active organizations</span>
                <strong>{activeOrganizations}</strong>
                <small>of {data.organizations.length} registered</small>
              </div>
              <div className="metric">
                <span>Identity records</span>
                <strong>{data.nicRecords.length}</strong>
                <small>
                  <b className="up">+12%</b> this period
                </small>
              </div>
              <div className="metric">
                <span>Birth notifications</span>
                <strong>{data.notifications.length}</strong>
                <small>
                  {data.registeredChildren.length} registrations completed
                </small>
              </div>
              <div className="metric accent">
                <span>Payment volume</span>
                <strong>${totalPayments.toFixed(2)}</strong>
                <small>{data.transactions.length} sandbox transactions</small>
              </div>
            </section>
            <section className="content-grid">
              <div className="panel wide">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Recent activity</span>
                    <h3>Latest transactions</h3>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setView("payments")}
                  >
                    View all <span>→</span>
                  </button>
                </div>
                <Table
                  rows={filter(data.transactions)}
                  columns={[
                    { key: "transactionId", label: "Transaction" },
                    { key: "amount", label: "Amount" },
                    { key: "status", label: "Status" },
                    { key: "createdAt", label: "Created" },
                  ]}
                />
              </div>
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Service health</span>
                    <h3>Connected APIs</h3>
                  </div>
                  <span className="health-dot" />
                </div>
                <div className="service-list">
                  {data.specs.map((spec) => (
                    <div className="service" key={spec.title}>
                      <span className="service-icon">{spec.title[0]}</span>
                      <div>
                        <strong>
                          {spec.title.split(" ").slice(0, 3).join(" ")}
                        </strong>
                        <small>
                          {spec.operations.length} documented operations
                        </small>
                      </div>
                      <Status value="ACTIVE" />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="detail-view">
            <div className="detail-heading">
              <div>
                <p className="eyebrow coral">Seed data explorer</p>
                <h2>{selected?.title}</h2>
                <p>
                  {selected?.operations[0] ?? "Documented sandbox operations"}
                </p>
              </div>
              <span className="api-version">API {selected?.version}</span>
            </div>
            {view === "identity" && (
              <>
                <div className="mini-grid">
                  <div>
                    <span>Organizations</span>
                    <strong>{data.organizations.length}</strong>
                  </div>
                  <div>
                    <span>Subscriptions</span>
                    <strong>4</strong>
                  </div>
                  <div>
                    <span>NIC records</span>
                    <strong>{data.nicRecords.length}</strong>
                  </div>
                </div>
                <div className="panel">
                  <div className="panel-head">
                    <div>
                      <span className="eyebrow">Identity records</span>
                      <h3>National identity data</h3>
                    </div>
                  </div>
                  <Table
                    rows={filter(data.nicRecords)}
                    columns={[
                      { key: "idCardNumber", label: "NIC number" },
                      { key: "fullNameEnglish", label: "Full name" },
                      { key: "gender", label: "Gender" },
                      { key: "nicStatus", label: "Status" },
                      { key: "contactPhoneNo", label: "Contact" },
                    ]}
                  />
                </div>
              </>
            )}
            {view === "births" && (
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Birth notifications</span>
                    <h3>Registration lifecycle</h3>
                  </div>
                </div>
                <Table
                  rows={filter(data.notifications)}
                  columns={[
                    { key: "notificationId", label: "Notification" },
                    { key: "status", label: "Status" },
                    { key: "numberOfChildren", label: "Children" },
                    { key: "createdAt", label: "Received" },
                  ]}
                />
              </div>
            )}
            {view === "payments" && (
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Payment sandbox</span>
                    <h3>Transaction ledger</h3>
                  </div>
                </div>
                <Table
                  rows={filter(data.transactions)}
                  columns={[
                    { key: "transactionId", label: "Transaction" },
                    { key: "merchantId", label: "Merchant" },
                    { key: "amount", label: "Amount" },
                    { key: "currency", label: "Currency" },
                    { key: "status", label: "Status" },
                  ]}
                />
              </div>
            )}
          </section>
        )}
        <footer>
          <span>DIS control console</span>
          <span>Server-rendered from repository seed data</span>
        </footer>
      </main>
    </div>
  );
}
