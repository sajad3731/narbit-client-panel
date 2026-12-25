import CryptoDepositDetail from "@/components/history/CryptoDepositDetail";
import { use } from "react";
import { historyHref } from "../../../_lib/search-params";

interface HistoryWithdrawDepositDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: HistoryWithdrawDepositDetail) => {
  const { uuid } = use(params);
  return (
    <>
      <CryptoDepositDetail
        backLink={historyHref("deposit", "crypto")}
        uuid={uuid}
      />
    </>
  );
};

export default Page;
