export type PersonDetails = {
  fullName: string;
  sludi?: string;
};

export type FacilityDetails = {
  facilityId: string;
  facilityName: string;
  wardNumber: string;
  practitionerId: string;
};

export type ChildClinicalDetails = {
  childIndex: number;
  dateOfBirth: string;
  sex: string;
  weight: { kg: number; g: number };
};

export type BirthNotificationRequest = {
  facilityDetails: FacilityDetails;
  motherDetails: PersonDetails;
  fatherDetails?: PersonDetails;
  numberOfChildren: number;
  children: ChildClinicalDetails[];
};

export type BirthNotificationResponse = {
  notificationId: string;
  status: string;
  message: string;
  timestamp: string;
};

export type RegisteredChildInput = {
  childIndex: number;
  fullName: string;
  sludi: string;
};

export type PatientLifecycleBirthRegistrationRequest = {
  notificationId: string;
  rgdRegistrationNumber: string;
  dateOfRegistration: string;
  registeredChildren: RegisteredChildInput[];
};

export type PatientLifecycleBirthRegistrationResponse = {
  transactionId: string;
  notificationId: string;
  lifecycleUpdates: {
    maternityRecordStatus: string;
    newbornPhnGenerated: boolean;
    mpiUpdateStatus: string;
  };
  processedAt: string;
};

export type PaymentInitiateRequest = {
  merchant_id: string;
  amount: number;
  currency: string;
  notify_url: string;
  return_url: string;
  metadata: {
    first_name: string;
    last_name: string;
    email: string;
  };
};

export type PaymentInitiateResponse = {
  status: string;
  message: string;
  data: {
    transaction_id: string;
    redirect_url: string;
  };
};

export type NicLookupResult = {
  idCardNumber: string;
  fullNameEnglish: string;
  gender: string;
  dateOfBirth: string;
  nicStatus: string;
  contactPhoneNo: string;
  placeOfBirthEnglish: string;
  addressLine1English: string;
  addressLine2English: string;
  addressLine3English: string;
};
