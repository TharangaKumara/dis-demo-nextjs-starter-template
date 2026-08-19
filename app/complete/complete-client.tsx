"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StatusPill } from "@/app/components/shell";

type Payment = {
  transactionId: string;
  status: string;
  amount: number;
  currency: string;
  bankReference?: string;
  notificationId?: string;
};

export function CompleteClient() {
  const params = useSearchParams();
  const txn = params.get("txn");
  const [payment, setPayment] = useState<Payment | null>(null);

  useEffect(() => {
    if (!txn) return;
    fetch(`/api/payments/${txn}`)
      .then((response) => response.json())
      .then((body) => setPayment(body.payment ?? null))
      .catch(() => setPayment(null));
  }, [txn]);

  return (
    <div className="mx-auto max-w-xl space-y-5 rounded-2xl bg-white p-6">
      <h1 className="font-display text-3xl">Registration complete</h1>
      <p className="text-sm text-[#718084]">
        The birth is on the digital register and the certificate fee has been
        settled through the mocked bank transfer.
      </p>
      {payment && (
        <div className="space-y-2 text-sm">
          <p className="flex items-center gap-2">
            Payment <StatusPill value={payment.status} />
          </p>
          <p className="font-mono text-xs">{payment.transactionId}</p>
          {payment.bankReference && (
            <p>Bank reference {payment.bankReference}</p>
          )}
          {payment.notificationId && (
            <p>Linked notification {payment.notificationId}</p>
          )}
        </div>
      )}
      <Link href="/" className="inline-block rounded-full bg-[#142b35] px-5 py-2.5 text-sm text-white">
        Back to registry
      </Link>
    </div>
  );
}
