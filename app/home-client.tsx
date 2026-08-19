"use client";

import Link from "next/link";
import { StatusPill } from "@/app/components/shell";
import type { getRegistrySnapshot } from "@/lib/seed-store";

type Snapshot = ReturnType<typeof getRegistrySnapshot>;

export function HomeClient({ data }: { data: Snapshot }) {
  const pending = data.notifications.filter(
    (item) => item.status === "SUBMITTED_TO_RGD",
  );

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#ed694a]">
            REGISTRAR GENERAL&apos;S DEPARTMENT
          </p>
          <h1 className="font-display mt-2 text-4xl leading-tight text-[#142b35]">
            Register a birth, then pay the certificate fee to the bank.
          </h1>
          <p className="mt-4 max-w-xl text-[#718084]">
            Hospital notification and RGD lifecycle sync follow the Birth
            Registration OpenAPI. Identity lookup and bank checkout are mocked
            from seed data where the catalogue has no operation.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-full bg-[#ed694a] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Start a registration
            </Link>
            {pending[0] && (
              <Link
                href={`/register?notificationId=${pending[0].notificationId}`}
                className="rounded-full border border-[#142b35] px-5 py-2.5 text-sm font-semibold"
              >
                Continue {pending[0].notificationId}
              </Link>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Notifications", data.notifications.length],
            ["Registered children", data.registeredChildren.length],
            ["Payments", data.payments.length],
            [
              "Certificate fee",
              `${data.certificateFee.currency} ${data.certificateFee.amount}`,
            ],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-2xl bg-white p-4 shadow-[0_1px_0_#dcded7]"
            >
              <p className="text-xs text-[#718084]">{label}</p>
              <p className="mt-1 font-display text-2xl">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-display text-xl">Birth notifications</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[#718084]">
              <tr>
                <th className="pb-2">Notification</th>
                <th className="pb-2">Mother</th>
                <th className="pb-2">Facility</th>
                <th className="pb-2">Children</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.notifications.map((row) => (
                <tr key={row.notificationId} className="border-t border-[#f0eee8]">
                  <td className="py-3 font-mono text-xs">{row.notificationId}</td>
                  <td>{row.motherDetails.fullName}</td>
                  <td>{row.facilityDetails.facilityName}</td>
                  <td>{row.numberOfChildren}</td>
                  <td>
                    <StatusPill value={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5">
          <h2 className="font-display text-xl">Registered children</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {data.registeredChildren.map((child) => (
              <li
                key={`${child.transactionId}-${child.childIndex}`}
                className="flex items-center justify-between gap-3 border-b border-[#f0eee8] pb-3"
              >
                <span>
                  <strong>{child.fullName}</strong>
                  <span className="block text-xs text-[#718084]">
                    SLUDI {child.sludi} · {child.phn}
                  </span>
                </span>
                <span className="font-mono text-xs">{child.notificationId}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-white p-5">
          <h2 className="font-display text-xl">Bank payments</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {data.payments.map((payment) => (
              <li
                key={payment.transactionId}
                className="flex items-center justify-between gap-3 border-b border-[#f0eee8] pb-3"
              >
                <span>
                  <strong>
                    {payment.currency} {payment.amount}
                  </strong>
                  <span className="block font-mono text-xs text-[#718084]">
                    {payment.transactionId}
                  </span>
                </span>
                <StatusPill value={payment.status} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
