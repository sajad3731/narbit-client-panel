import CryptoDepositDetail from "@/components/history/CryptoDepositDetail";
import { use } from "react";

interface CryptoDepositResultDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: CryptoDepositResultDetail) => {
  const { uuid } = use(params);
  return <CryptoDepositDetail backLink="/wallet" uuid={uuid} />;
};

export default Page;
