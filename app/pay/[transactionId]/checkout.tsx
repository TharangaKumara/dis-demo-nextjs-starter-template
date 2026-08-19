"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StatusPill } from "@/app/components/shell";

type Payload = {
  mockedBecause: string;
  bank: {
    name: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
  payment: {
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
    merchantName: string;
    notificationId?: string;
    metadata: { first_name: string; last_name: string; email: string };
  };
};

export function BankCheckout() {
  const params = useParams<{ transactionId: string }>();
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/payments/${params.transactionId}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) {
          throw new Error(body?.error?.message ?? "Payment not found");
        }
        setData(body);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load payment"),
      );
  }, [params.transactionId]);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/payments/${params.transactionId}/complete`,
        { method: "POST" },
      );
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error?.message ?? "Settlement failed");
      }
      router.push(`/complete?txn=${params.transactionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Settlement failed");
      setBusy(false);
    }
  }

  if (error && !data) {
    return <p className="text-sm text-[#c4452e]">{error}</p>;
  }
  if (!data) {
    return <p className="text-sm text-[#718084]">Loading bank transfer…</p>;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 rounded-2xl bg-white p-6">
      <p className="text-xs font-semibold tracking-[0.18em] text-[#ed694a]">
        MOCK BANK CHECKOUT
      </p>
      <h1 className="font-display text-3xl">Pay Registrar General&apos;s fee</h1>
      <p className="text-sm text-[#718084]">{data.mockedBecause}</p>
      <div className="rounded-2xl bg-[#142b35] p-5 text-white">
        <p className="text-sm opacity-70">Amount due</p>
        <p className="font-display text-4xl">
          {data.payment.currency} {data.payment.amount}
        </p>
        <p className="mt-2 font-mono text-xs opacity-70">
          {data.payment.transactionId}
        </p>
      </div>
      <dl className="grid gap-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-[#718084]">Bank</dt>
          <dd>
            {data.bank.name}, {data.bank.branch}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#718084]">Account name</dt>
          <dd>{data.bank.accountName}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#718084]">Account number</dt>
          <dd className="font-mono">{data.bank.accountNumber}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#718084]">Payer</dt>
          <dd>
            {data.payment.metadata.first_name} {data.payment.metadata.last_name}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#718084]">Status</dt>
          <dd>
            <StatusPill value={data.payment.status} />
          </dd>
        </div>
      </dl>
      {error && <p className="text-sm text-[#c4452e]">{error}</p>}
      <button
        className="w-full rounded-full bg-[#53b69a] px-5 py-3 font-semibold text-[#142b35] disabled:opacity-50"
        disabled={busy || data.payment.status === "COMPLETED"}
        onClick={confirm}
      >
        {busy ? "Settling…" : "Confirm bank transfer"}
      </button>
    </div>
  );
}
