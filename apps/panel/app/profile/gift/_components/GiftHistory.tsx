import { useMemo } from "react";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import {
  serializeSearchGiftCodePayoutsParams,
  useApiRouterTypeMARKETINGSearchGiftCodePayoutsNormalized,
  type GiftCodePayoutNormalized,
} from "@narbit/data";
import { Skeleton } from "@narbit/uikit";
import { decimalize, formatDate } from "@narbit/utils";
import { SearchXIcon } from "lucide-react";
import { RemoteLogoImage } from "@/components/remote-logo-image";

interface Props {
  isMobile: boolean;
}

const GiftHistory = ({ isMobile }: Props) => {
  const { userUuid } = useProfileUser();
  const params = useMemo(
    () =>
      serializeSearchGiftCodePayoutsParams({
        giftCodeTypes: ["STATIC", "UNIQUE"],
      }),
    []
  );
  const { data, isLoading } =
    useApiRouterTypeMARKETINGSearchGiftCodePayoutsNormalized(userUuid, params);

  return (
    <div className="w-full">
      {isMobile ? (
        <Mobile list={data?.data.items ?? []} isLoading={isLoading} />
      ) : (
        <Desktop list={data?.data.items ?? []} isLoading={isLoading} />
      )}
    </div>
  );
};

export default GiftHistory;

const headerList = [
  {
    id: "1",
    title: "کد هدیه",
  },
  {
    id: "2",
    title: "نوع جایزه",
  },
  {
    id: "3",
    title: "مقدار جایزه",
  },
  {
    id: "4",
    title: "تاریخ دریافت",
  },
];

const Desktop = ({
  list,
  isLoading,
}: {
  list: GiftCodePayoutNormalized[];
  isLoading: boolean;
}) => {
  if (list.length === 0 && !isLoading) {
    return (
      <div className="w-full rounded-3xl bg-background p-6">
        <div className="text-base font-bold text-foreground">تاریخچه</div>
        <div className="flex w-full flex-col items-center py-8">
          <SearchXIcon className="h-6 w-6 text-muted-foreground" />
          <div className="mt-4 text-sm font-medium text-foreground">
            تاریخچه شما خالی است
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-3xl bg-background p-6">
      <div className="text-base font-bold text-foreground">تاریخچه</div>
      <div className="mt-6 flex w-full items-center gap-x-2">
        {headerList.map((item, index) => (
          <div
            key={item.id}
            className={`flex flex-1 ${index !== 0 ? "justify-center" : ""}`}
          >
            <div className="text-sm font-medium text-muted-foreground">
              {item.title}
            </div>
          </div>
        ))}
      </div>

      <div className="w-full">
        {isLoading
          ? [1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none"
              >
                <Skeleton className="h-5 flex-1 rounded-full" />
                <Skeleton className="h-5 flex-1 rounded-full" />
                <Skeleton className="h-5 flex-1 rounded-full" />
                <Skeleton className="h-5 flex-1 rounded-full" />
              </div>
            ))
          : list.map((item) => (
              <div
                key={item.campaign_payout_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none"
              >
                <div className="flex-1 text-sm font-medium text-foreground">
                  {item.code}
                </div>
                <div className="flex-1 text-center text-sm font-medium text-foreground">
                  {item.currency_type_meta.persian_name}
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-1 text-sm font-medium text-foreground">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {decimalize(item.amount).toFixed()}
                  </StatefulText>
                  <div>{item.currency_type_meta.persian_name}</div>
                </div>
                <div className="flex-1 text-center text-xs font-medium text-muted-foreground">
                  {formatDate(item.created_at)}
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const Mobile = ({
  list,
  isLoading,
}: {
  list: GiftCodePayoutNormalized[];
  isLoading: boolean;
}) => {
  if (list.length === 0 && !isLoading) {
    return (
      <div className="w-full">
        <div className="text-sm font-bold text-foreground">تاریخچه</div>
        <div className="mt-4 flex w-full flex-col items-center rounded-lg border border-muted py-8">
          <SearchXIcon className="h-6 w-6 text-muted-foreground" />
          <div className="mt-4 text-sm font-medium text-foreground">
            تاریخچه شما خالی است
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full">
      <div className="text-sm font-bold text-foreground">تاریخچه</div>
      <div className="mt-3 flex w-full flex-col">
        {isLoading
          ? [1, 2, 3].map((item) => <MobileItemLoading key={item} />)
          : list.map((item) => (
              <div
                key={item.campaign_payout_uuid}
                className="flex w-full items-center justify-between gap-x-2 border-b border-border py-4 last:border-none"
              >
                <div className="flex items-center gap-x-3">
                  <RemoteLogoImage
                    src={item.currency_type_meta.logo_url}
                    alt={item.currency_type_meta.code}
                    fallbackText={item.currency_type_meta.code}
                    size={24}
                    className="h-6 w-6"
                  />
                  <div>
                    <div className="flex items-center gap-x-1">
                      <StatefulText className="text-xs font-semibold text-foreground">
                        {decimalize(item.amount).toFixed()}
                      </StatefulText>
                      <div className="text-xs font-semibold text-foreground">
                        {item.currency_type_meta.persian_name}
                      </div>
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      {item.code}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  {formatDate(item.created_at)}
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const MobileItemLoading = () => {
  return (
    <div className="flex w-full items-center justify-between gap-x-2 border-b border-border py-4 last:border-none">
      <div className="flex items-center gap-x-3">
        <Skeleton className="h-6 w-6 rounded-full" />
        <div>
          <Skeleton className="h-4! w-8" />
          <Skeleton className="mt-1 h-4! w-6" />
        </div>
      </div>
      <Skeleton className="h-4! w-8" />
    </div>
  );
};
