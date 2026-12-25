import FiatWithdrawDetail from "@/components/history/FiatWithdrawDetail";
import { use } from "react";

interface FiatWithdrawResultDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: FiatWithdrawResultDetail) => {
  const { uuid } = use(params);
  return <FiatWithdrawDetail uuid={uuid} backLink={"/wallet"} />;
};

export default Page;
