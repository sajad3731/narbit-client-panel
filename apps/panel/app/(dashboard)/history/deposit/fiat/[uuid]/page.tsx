import FiatDepositDetail from "@/components/history/FiatDepositDetail";
import { use } from "react";
import { historyHref } from "../../../_lib/search-params";

interface HistoryFiatDepositDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: HistoryFiatDepositDetail) => {
  const { uuid } = use(params);
  return (
    <>
      <FiatDepositDetail
        uuid={uuid}
        backLink={historyHref("deposit", "fiat")}
      />
    </>
  );
};

export default Page;
