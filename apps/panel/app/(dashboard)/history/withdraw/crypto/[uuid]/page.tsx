import CryptoWithdrawDetail from "@/components/history/CryptoWithdrawDetail";
import { use } from "react";
import { historyHref } from "../../../_lib/search-params";

interface HistoryCryptoWithdrawDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: HistoryCryptoWithdrawDetail) => {
  const { uuid } = use(params);
  return (
    <CryptoWithdrawDetail
      uuid={uuid}
      backLink={historyHref("withdraw", "crypto")}
    />
  );
};

export default Page;
