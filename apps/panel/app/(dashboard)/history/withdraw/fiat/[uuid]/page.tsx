import FiatWithdrawDetail from "@/components/history/FiatWithdrawDetail";
import { use } from "react";
import { historyHref } from "../../../_lib/search-params";

interface HistoryFiatDepositDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: HistoryFiatDepositDetail) => {
  const { uuid } = use(params);
  return (
    <>
      <FiatWithdrawDetail
        uuid={uuid}
        backLink={historyHref("withdraw", "fiat")}
      />
    </>
  );
};

export default Page;
