"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SourceBadge, StatusPill } from "@/app/components/shell";

type NicRecord = {
  idCardNumber: string;
  fullNameEnglish: string;
  gender: string;
  dateOfBirth: string;
  nicStatus: string;
  contactPhoneNo: string;
};

type ChildForm = {
  dateOfBirth: string;
  sex: string;
  kg: string;
  g: string;
};

type NotificationResult = {
  notificationId: string;
  status: string;
  source?: string;
};

type RegisterResult = {
  transactionId: string;
  notificationId: string;
  source?: string;
};

const facilities = [
  {
    facilityId: "CWH",
    facilityName: "Castle Street Hospital for Women",
    wardNumber: "W-05",
    practitionerId: "MC-9921",
  },
  {
    facilityId: "NHSL",
    facilityName: "National Hospital of Sri Lanka",
    wardNumber: "W-12",
    practitionerId: "MC-4412",
  },
  {
    facilityId: "THK",
    facilityName: "Teaching Hospital Kandy",
    wardNumber: "W-02",
    practitionerId: "MC-7731",
  },
];

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message ?? `Request failed (${response.status})`);
  }
  return data as T;
}

function sludiFromNic(record: NicRecord) {
  const digits = record.idCardNumber.replace(/\D/g, "").padStart(8, "0");
  return `19${digits.slice(0, 10)}`;
}

export function RegisterWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const resumeId = params.get("notificationId");
  const [step, setStep] = useState(resumeId ? 4 : 1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [motherNic, setMotherNic] = useState("845231907V");
  const [fatherNic, setFatherNic] = useState("736604450V");
  const [mother, setMother] = useState<NicRecord | null>(null);
  const [father, setFather] = useState<NicRecord | null>(null);

  const [facilityId, setFacilityId] = useState(facilities[0].facilityId);
  const [children, setChildren] = useState<ChildForm[]>([
    {
      dateOfBirth: "2026-07-30T08:15",
      sex: "Female",
      kg: "3",
      g: "250",
    },
  ]);

  const [notification, setNotification] = useState<NotificationResult | null>(
    resumeId ? { notificationId: resumeId, status: "SUBMITTED_TO_RGD" } : null,
  );
  const [childNames, setChildNames] = useState([{ fullName: "Saduni Perera" }]);
  const [registration, setRegistration] = useState<RegisterResult | null>(null);

  const [payer, setPayer] = useState({
    first_name: "Jane",
    last_name: "Doe",
    email: "jane.doe@example.com",
  });

  const facility = useMemo(
    () => facilities.find((item) => item.facilityId === facilityId) ?? facilities[0],
    [facilityId],
  );

  useEffect(() => {
    if (!resumeId) return;
    fetch("/api/registry")
      .then((response) => response.json())
      .then(
        (body: {
          notifications?: {
            notificationId: string;
            numberOfChildren: number;
            status: string;
          }[];
          registeredChildren?: { notificationId: string; fullName: string }[];
        }) => {
          const current = body.notifications?.find(
            (item) => item.notificationId === resumeId,
          );
          if (current) {
            setNotification({
              notificationId: current.notificationId,
              status: current.status,
              source: "mock",
            });
            const named = body.registeredChildren?.filter(
              (child) => child.notificationId === resumeId,
            );
            const count = current.numberOfChildren || 1;
            setChildNames(
              Array.from({ length: count }, (_, index) => ({
                fullName: named?.[index]?.fullName ?? `Child ${index + 1}`,
              })),
            );
          }
        },
      )
      .catch(() => undefined);
  }, [resumeId]);

  async function lookup(which: "mother" | "father") {
    setError(null);
    setBusy(true);
    try {
      const nic = which === "mother" ? motherNic : fatherNic;
      const result = await postJson<{ record: NicRecord }>(
        "/api/identity/lookup",
        { nic },
      );
      if (which === "mother") setMother(result.record);
      else setFather(result.record);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitNotification() {
    if (!mother) {
      setError("Verify the mother's NIC before submitting.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const result = await postJson<NotificationResult>(
        "/api/births/notifications",
        {
          facilityDetails: facility,
          motherDetails: {
            fullName: mother.fullNameEnglish,
            sludi: sludiFromNic(mother),
          },
          fatherDetails: father
            ? {
                fullName: father.fullNameEnglish,
                sludi: sludiFromNic(father),
              }
            : undefined,
          numberOfChildren: children.length,
          children: children.map((child, index) => ({
            childIndex: index + 1,
            dateOfBirth: new Date(child.dateOfBirth).toISOString(),
            sex: child.sex,
            weight: { kg: Number(child.kg), g: Number(child.g) },
          })),
        },
      );
      setNotification(result);
      setChildNames(
        children.map((_, index) => ({
          fullName: childNames[index]?.fullName || `Child ${index + 1}`,
        })),
      );
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  async function registerBirth() {
    if (!notification) return;
    setError(null);
    setBusy(true);
    try {
      const year = new Date().getFullYear();
      const result = await postJson<RegisterResult>("/api/births/register", {
        notificationId: notification.notificationId,
        rgdRegistrationNumber: `RGD-B-${year}-${String(112000 + Math.floor(Math.random() * 800)).padStart(6, "0")}`,
        dateOfRegistration: new Date().toISOString().slice(0, 10),
        registeredChildren: childNames.map((child, index) => ({
          childIndex: index + 1,
          fullName: child.fullName,
          sludi: `20${year}${String(100000 + index).slice(-6)}`,
        })),
      });
      setRegistration(result);
      setStep(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  async function startPayment() {
    setError(null);
    setBusy(true);
    try {
      const result = await postJson<{
        data: { redirect_url: string };
      }>("/api/payments/initiate", {
        notificationId: notification?.notificationId,
        metadata: payer,
      });
      router.push(result.data.redirect_url.replace(/^https?:\/\/[^/]+/, "") || "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment initiate failed");
    } finally {
      setBusy(false);
    }
  }

  const steps = [
    "Parent identity",
    "Birth details",
    "Notify RGD",
    "Register names",
    "Pay bank fee",
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <ol className="space-y-2 text-sm">
        {steps.map((label, index) => (
          <li
            key={label}
            className={`rounded-xl px-3 py-2 ${
              step === index + 1
                ? "bg-[#142b35] text-white"
                : step > index + 1
                  ? "bg-white text-[#0f7a6b]"
                  : "bg-white/60 text-[#718084]"
            }`}
          >
            <span className="font-mono text-xs">{index + 1}</span> {label}
          </li>
        ))}
      </ol>

      <section className="rounded-2xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="font-display text-3xl">{steps[step - 1]}</h1>
          {notification && <StatusPill value={notification.status} />}
        </div>
        {error && (
          <p className="mb-4 rounded-xl bg-[#ed694a]/10 px-3 py-2 text-sm text-[#c4452e]">
            {error}
          </p>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <p className="text-sm text-[#718084]">
              NIC lookup is mocked from{" "}
              <code>openAPI/seed-data/DRP Identity Data Services/nic_records.csv</code>
              . Sample NICs: 736604450V, 845231907V, 901245667V.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm">
                Mother NIC
                <input
                  className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                  value={motherNic}
                  onChange={(event) => setMotherNic(event.target.value)}
                />
              </label>
              <label className="text-sm">
                Father NIC (optional)
                <input
                  className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                  value={fatherNic}
                  onChange={(event) => setFatherNic(event.target.value)}
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="rounded-full bg-[#142b35] px-4 py-2 text-sm text-white"
                onClick={() => lookup("mother")}
                disabled={busy}
              >
                Verify mother
              </button>
              <button
                className="rounded-full border border-[#142b35] px-4 py-2 text-sm"
                onClick={() => lookup("father")}
                disabled={busy}
              >
                Verify father
              </button>
            </div>
            {mother && (
              <p className="text-sm">
                Mother: <strong>{mother.fullNameEnglish}</strong> · {mother.gender} ·{" "}
                {mother.nicStatus}
              </p>
            )}
            {father && (
              <p className="text-sm">
                Father: <strong>{father.fullNameEnglish}</strong> · {father.gender}
              </p>
            )}
            <button
              className="rounded-full bg-[#ed694a] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              disabled={!mother}
              onClick={() => setStep(2)}
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <label className="block text-sm">
              Hospital
              <select
                className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                value={facilityId}
                onChange={(event) => setFacilityId(event.target.value)}
              >
                {facilities.map((item) => (
                  <option key={item.facilityId} value={item.facilityId}>
                    {item.facilityName}
                  </option>
                ))}
              </select>
            </label>
            {children.map((child, index) => (
              <div key={index} className="grid gap-3 rounded-xl bg-[#f5f3ed] p-4 md:grid-cols-4">
                <label className="text-sm md:col-span-2">
                  Date and time of birth
                  <input
                    type="datetime-local"
                    className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                    value={child.dateOfBirth}
                    onChange={(event) => {
                      const next = [...children];
                      next[index] = { ...child, dateOfBirth: event.target.value };
                      setChildren(next);
                    }}
                  />
                </label>
                <label className="text-sm">
                  Sex
                  <select
                    className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                    value={child.sex}
                    onChange={(event) => {
                      const next = [...children];
                      next[index] = { ...child, sex: event.target.value };
                      setChildren(next);
                    }}
                  >
                    <option>Female</option>
                    <option>Male</option>
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-sm">
                    kg
                    <input
                      className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                      value={child.kg}
                      onChange={(event) => {
                        const next = [...children];
                        next[index] = { ...child, kg: event.target.value };
                        setChildren(next);
                      }}
                    />
                  </label>
                  <label className="text-sm">
                    g
                    <input
                      className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                      value={child.g}
                      onChange={(event) => {
                        const next = [...children];
                        next[index] = { ...child, g: event.target.value };
                        setChildren(next);
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
            <button
              className="text-sm text-[#24444e] underline"
              onClick={() =>
                setChildren([
                  ...children,
                  { dateOfBirth: children[0].dateOfBirth, sex: "Male", kg: "2", g: "800" },
                ])
              }
            >
              Add another child
            </button>
            <div className="flex gap-2">
              <button className="rounded-full border px-4 py-2 text-sm" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                className="rounded-full bg-[#ed694a] px-5 py-2.5 text-sm font-semibold text-white"
                onClick={() => setStep(3)}
              >
                Review and notify
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <p className="text-sm text-[#718084]">
              Calls <code>POST /v1/births/notifications</code>. If the DIS gateway
              is unavailable, the seed store completes the same response shape.
            </p>
            <dl className="grid gap-2 text-sm md:grid-cols-2">
              <div>
                <dt className="text-[#718084]">Mother</dt>
                <dd>{mother?.fullNameEnglish}</dd>
              </div>
              <div>
                <dt className="text-[#718084]">Facility</dt>
                <dd>{facility.facilityName}</dd>
              </div>
              <div>
                <dt className="text-[#718084]">Children</dt>
                <dd>{children.length}</dd>
              </div>
            </dl>
            <div className="flex gap-2">
              <button className="rounded-full border px-4 py-2 text-sm" onClick={() => setStep(2)}>
                Back
              </button>
              <button
                className="rounded-full bg-[#ed694a] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                disabled={busy}
                onClick={submitNotification}
              >
                {busy ? "Submitting…" : "Submit birth notification"}
              </button>
            </div>
          </div>
        )}

        {step === 4 && notification && (
          <div className="space-y-5">
            <p className="flex items-center gap-2 text-sm text-[#718084]">
              Notification {notification.notificationId}
              <SourceBadge source={notification.source} />
            </p>
            <p className="text-sm text-[#718084]">
              Calls <code>POST /v1/patients/lifecycle/birth-registration</code>{" "}
              (RGD → hospital sync). Naming is a local step; the catalogue has no
              separate name-entry API.
            </p>
            {childNames.map((child, index) => (
              <label key={index} className="block text-sm">
                Child {index + 1} full name
                <input
                  className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                  value={child.fullName}
                  onChange={(event) => {
                    const next = [...childNames];
                    next[index] = { fullName: event.target.value };
                    setChildNames(next);
                  }}
                />
              </label>
            ))}
            <button
              className="rounded-full bg-[#ed694a] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              disabled={busy}
              onClick={registerBirth}
            >
              {busy ? "Registering…" : "Register at RGD"}
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            {registration && (
              <p className="flex items-center gap-2 text-sm">
                Lifecycle transaction {registration.transactionId}
                <SourceBadge source={registration.source} />
              </p>
            )}
            <p className="text-sm text-[#718084]">
              Certificate fee uses <code>POST /api/sandbox/initiate</code>. Bank
              checkout is mocked because that spec has no capture or bank-transfer
              operation.
            </p>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="text-sm">
                First name
                <input
                  className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                  value={payer.first_name}
                  onChange={(event) =>
                    setPayer({ ...payer, first_name: event.target.value })
                  }
                />
              </label>
              <label className="text-sm">
                Last name
                <input
                  className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                  value={payer.last_name}
                  onChange={(event) =>
                    setPayer({ ...payer, last_name: event.target.value })
                  }
                />
              </label>
              <label className="text-sm">
                Email
                <input
                  className="mt-1 w-full rounded-xl border border-[#dcded7] px-3 py-2"
                  value={payer.email}
                  onChange={(event) =>
                    setPayer({ ...payer, email: event.target.value })
                  }
                />
              </label>
            </div>
            <button
              className="rounded-full bg-[#ed694a] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              disabled={busy}
              onClick={startPayment}
            >
              {busy ? "Creating session…" : "Pay certificate fee to bank"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
