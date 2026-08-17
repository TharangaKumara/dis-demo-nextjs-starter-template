import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  get disGatewayBaseUrl() {
    return required("DIS_GATEWAY_BASE_URL");
  },
  get disClientId() {
    return required("DIS_CLIENT_ID");
  },
  get disApiKey() {
    return required("DIS_API_KEY");
  },
};
