import { AppShell } from "@/app/components/shell";
import { BankCheckout } from "@/app/pay/[transactionId]/checkout";

export default function PayPage() {
  return (
    <AppShell>
      <BankCheckout />
    </AppShell>
  );
}
