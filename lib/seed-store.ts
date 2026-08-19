import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";
import { parseCsv, parseJsonField, type SeedRow } from "@/lib/csv";
import type {
  BirthNotificationRequest,
  BirthNotificationResponse,
  ChildClinicalDetails,
  FacilityDetails,
  NicLookupResult,
  PatientLifecycleBirthRegistrationRequest,
  PatientLifecycleBirthRegistrationResponse,
  PaymentInitiateRequest,
  PaymentInitiateResponse,
  PersonDetails,
} from "@/lib/api-types";

export type NotificationRecord = {
  notificationId: string;
  status: string;
  createdAt: string;
  facilityDetails: FacilityDetails;
  motherDetails: PersonDetails;
  fatherDetails?: PersonDetails;
  numberOfChildren: number;
  children: ChildClinicalDetails[];
};

export type RegistrationRecord = {
  transactionId: string;
  notificationId: string;
  rgdRegistrationNumber: string;
  dateOfRegistration: string;
  processedAt: string;
  phnGenerated: boolean;
};

export type RegisteredChildRecord = {
  notificationId: string;
  transactionId: string;
  childIndex: number;
  fullName: string;
  sludi: string;
  phn: string;
};

export type PaymentRecord = {
  transactionId: string;
  merchantId: string;
  merchantName: string;
  amount: number;
  currency: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  createdAt: string;
  updatedAt: string;
  notifyUrl: string;
  returnUrl: string;
  metadata: PaymentInitiateRequest["metadata"];
  notificationId?: string;
  mocked: boolean;
  bankReference?: string;
};

export const CERTIFICATE_FEE = {
  amount: 150.5,
  currency: "USD",
  merchantId: "merch_5f8a9d2c",
};

export const MOCK_BANK = {
  name: "Bank of Ceylon",
  branch: "Colombo Fort",
  accountName: "Registrar General's Department",
  accountNumber: "0007123456701",
};

type Store = {
  notifications: NotificationRecord[];
  registrations: RegistrationRecord[];
  registeredChildren: RegisteredChildRecord[];
  payments: PaymentRecord[];
  merchants: { merchantId: string; name: string }[];
  nicRecords: NicLookupResult[];
};

const root = path.join(process.cwd(), "openAPI");

function readRows(folder: string, file: string) {
  return parseCsv(
    readFileSync(path.join(root, "seed-data", folder, file), "utf8"),
  );
}

function nowIso() {
  return new Date().toISOString();
}

function loadStore(): Store {
  const childrenByNotification = new Map<string, ChildClinicalDetails[]>();
  for (const row of readRows("Birth Registration", "notification_children.csv")) {
    const list = childrenByNotification.get(row.notificationId) ?? [];
    list.push({
      childIndex: Number(row.childIndex),
      dateOfBirth: row.dateOfBirth,
      sex: row.sex,
      weight: parseJsonField(row.weight, { kg: 0, g: 0 }),
    });
    childrenByNotification.set(row.notificationId, list);
  }

  const notifications = readRows(
    "Birth Registration",
    "birth_notifications.csv",
  ).map((row) => ({
    notificationId: row.notificationId,
    status: row.status,
    createdAt: row.createdAt,
    facilityDetails: parseJsonField<FacilityDetails>(row.facilityDetails, {
      facilityId: "",
      facilityName: "",
      wardNumber: "",
      practitionerId: "",
    }),
    motherDetails: parseJsonField<PersonDetails>(row.motherDetails, {
      fullName: "",
    }),
    fatherDetails: row.fatherDetails
      ? parseJsonField<PersonDetails>(row.fatherDetails, { fullName: "" })
      : undefined,
    numberOfChildren: Number(row.numberOfChildren),
    children: (childrenByNotification.get(row.notificationId) ?? []).sort(
      (a, b) => a.childIndex - b.childIndex,
    ),
  }));

  const registrations = readRows(
    "Birth Registration",
    "birth_registrations.csv",
  ).map((row) => ({
    transactionId: row.transactionId,
    notificationId: row.notificationId,
    rgdRegistrationNumber: row.rgdRegistrationNumber,
    dateOfRegistration: row.dateOfRegistration,
    processedAt: row.processedAt,
    phnGenerated: true,
  }));

  const registeredChildren = readRows(
    "Birth Registration",
    "registered_children.csv",
  ).map((row) => ({
    notificationId: row.notificationId,
    transactionId: row.transactionId,
    childIndex: Number(row.childIndex),
    fullName: row.fullName,
    sludi: row.sludi,
    phn: row.phn,
  }));

  const merchants = readRows("Payments", "merchants.csv").map((row) => ({
    merchantId: row.merchantId,
    name: row.name,
  }));

  const payments = readRows("Payments", "transactions.csv").map((row) => ({
    transactionId: row.transactionId,
    merchantId: row.merchantId,
    merchantName:
      merchants.find((merchant) => merchant.merchantId === row.merchantId)
        ?.name ?? row.merchantId,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status as PaymentRecord["status"],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    notifyUrl: row.notifyUrl,
    returnUrl: row.returnUrl,
    metadata: parseJsonField(row.metadata, {
      first_name: "",
      last_name: "",
      email: "",
    }),
    mocked: true,
  }));

  const nicRecords = readRows("DRP Identity Data Services", "nic_records.csv").map(
    (row) => toNicLookup(row),
  );

  return {
    notifications,
    registrations,
    registeredChildren,
    payments,
    merchants,
    nicRecords,
  };
}

function toNicLookup(row: SeedRow): NicLookupResult {
  return {
    idCardNumber: row.idCardNumber,
    fullNameEnglish: row.fullNameEnglish,
    gender: row.gender,
    dateOfBirth: row.dateOfBirth,
    nicStatus: row.nicStatus,
    contactPhoneNo: row.contactPhoneNo,
    placeOfBirthEnglish: row.placeOfBirthEnglish,
    addressLine1English: row.addressLine1English,
    addressLine2English: row.addressLine2English,
    addressLine3English: row.addressLine3English,
  };
}

const globalStore = globalThis as typeof globalThis & { __disSeedStore?: Store };

function store() {
  if (!globalStore.__disSeedStore) {
    globalStore.__disSeedStore = loadStore();
  }
  return globalStore.__disSeedStore;
}

export function getRegistrySnapshot() {
  const current = store();
  return {
    notifications: current.notifications,
    registrations: current.registrations,
    registeredChildren: current.registeredChildren,
    payments: current.payments,
    merchants: current.merchants,
    nicRecords: current.nicRecords,
    certificateFee: CERTIFICATE_FEE,
    bank: MOCK_BANK,
  };
}

export function lookupNic(nic: string): NicLookupResult | null {
  const normalized = nic.trim().toUpperCase();
  return (
    store().nicRecords.find(
      (record) => record.idCardNumber.toUpperCase() === normalized,
    ) ?? null
  );
}

export function getNotification(notificationId: string) {
  return (
    store().notifications.find(
      (item) => item.notificationId === notificationId,
    ) ?? null
  );
}

export function mockSubmitBirthNotification(
  request: BirthNotificationRequest,
): BirthNotificationResponse {
  const notificationId = `BN-${new Date().getFullYear()}-${String(
    100000 + store().notifications.length,
  ).slice(-5)}`;
  const timestamp = nowIso();
  store().notifications.unshift({
    notificationId,
    status: "SUBMITTED_TO_RGD",
    createdAt: timestamp,
    facilityDetails: request.facilityDetails,
    motherDetails: request.motherDetails,
    fatherDetails: request.fatherDetails,
    numberOfChildren: request.numberOfChildren,
    children: request.children,
  });
  return {
    notificationId,
    status: "SUBMITTED_TO_RGD",
    message:
      "Birth notification successfully submitted to Registrar General's Department.",
    timestamp,
  };
}

export function mockSyncRegisteredBirth(
  request: PatientLifecycleBirthRegistrationRequest,
): PatientLifecycleBirthRegistrationResponse {
  const notification = getNotification(request.notificationId);
  if (!notification) {
    throw new Error(`Unknown notification ${request.notificationId}`);
  }

  const processedAt = nowIso();
  const transactionId = `TXN-LC-${String(80000 + store().registrations.length)}`;
  notification.status = "REGISTERED_AT_RGD";

  store().registrations.unshift({
    transactionId,
    notificationId: request.notificationId,
    rgdRegistrationNumber: request.rgdRegistrationNumber,
    dateOfRegistration: request.dateOfRegistration,
    processedAt,
    phnGenerated: true,
  });

  for (const child of request.registeredChildren) {
    store().registeredChildren.unshift({
      notificationId: request.notificationId,
      transactionId,
      childIndex: child.childIndex,
      fullName: child.fullName,
      sludi: child.sludi,
      phn: `PHN-${String(88000000 + store().registeredChildren.length)}`,
    });
  }

  return {
    transactionId,
    notificationId: request.notificationId,
    lifecycleUpdates: {
      maternityRecordStatus: "UPDATED",
      newbornPhnGenerated: true,
      mpiUpdateStatus: "SUCCESS",
    },
    processedAt,
  };
}

export function mockInitiatePayment(
  request: PaymentInitiateRequest,
  extras?: { origin: string; notificationId?: string },
): PaymentInitiateResponse {
  const merchant = store().merchants.find(
    (item) => item.merchantId === request.merchant_id,
  );
  if (!merchant) {
    throw new Error(`Invalid 'merchant_id': Merchant does not exist.`);
  }

  const transactionId = `txn_${crypto.randomUUID().replaceAll("-", "").slice(0, 18)}`;
  const createdAt = nowIso();
  store().payments.unshift({
    transactionId,
    merchantId: merchant.merchantId,
    merchantName: merchant.name,
    amount: request.amount,
    currency: request.currency,
    status: "PENDING",
    createdAt,
    updatedAt: createdAt,
    notifyUrl: request.notify_url,
    returnUrl: request.return_url,
    metadata: request.metadata,
    notificationId: extras?.notificationId,
    mocked: true,
  });

  const origin = extras?.origin ?? "http://localhost:3003";
  return {
    status: "success",
    message: "Payment session created.",
    data: {
      transaction_id: transactionId,
      redirect_url: `${origin}/pay/${transactionId}`,
    },
  };
}

export function rememberPayment(
  transactionId: string,
  request: PaymentInitiateRequest,
  extras?: { notificationId?: string; mocked?: boolean },
) {
  const merchant = store().merchants.find(
    (item) => item.merchantId === request.merchant_id,
  );
  const createdAt = nowIso();
  const existing = getPayment(transactionId);
  if (existing) return existing;
  const payment: PaymentRecord = {
    transactionId,
    merchantId: request.merchant_id,
    merchantName: merchant?.name ?? request.merchant_id,
    amount: request.amount,
    currency: request.currency,
    status: "PENDING",
    createdAt,
    updatedAt: createdAt,
    notifyUrl: request.notify_url,
    returnUrl: request.return_url,
    metadata: request.metadata,
    notificationId: extras?.notificationId,
    mocked: extras?.mocked ?? false,
  };
  store().payments.unshift(payment);
  return payment;
}

export function getPayment(transactionId: string) {
  return (
    store().payments.find((item) => item.transactionId === transactionId) ??
    null
  );
}

export function completeMockBankPayment(transactionId: string) {
  const payment = getPayment(transactionId);
  if (!payment) return null;
  payment.status = "COMPLETED";
  payment.updatedAt = nowIso();
  payment.bankReference = `BOC-${Date.now().toString().slice(-10)}`;
  return payment;
}
