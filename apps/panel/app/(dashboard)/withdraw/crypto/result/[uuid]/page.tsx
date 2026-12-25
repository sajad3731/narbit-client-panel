import CryptoWithdrawDetail from "@/components/history/CryptoWithdrawDetail";
import { use } from "react";

interface CryptoWithdrawResultDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: CryptoWithdrawResultDetail) => {
  const { uuid } = use(params);
  return <CryptoWithdrawDetail backLink="/wallet" uuid={uuid} allowCancel />;
};

export default Page;
