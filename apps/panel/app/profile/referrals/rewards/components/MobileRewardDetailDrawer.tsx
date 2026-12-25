import StatefulText from "@/components/stateful-text/StatefulText";
import { useProfileUser } from "@/components/profile";
import { Button, Drawer, DrawerContent, DrawerTitle } from "@narbit/uikit";
import { formatDate, formatIrt } from "@narbit/utils";
import { useApiRouterTypeMARKETINGGetCampaignBonusNormalized } from "@narbit/data";
import { ReferralDrawerDataRow } from "@/components/profile/referrals/ReferralDrawerDataRow";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** The payout being inspected; null while the drawer is closed. */
  campaignPayoutUuid?: string | null;
}

const MobileRewardDetailDrawer = ({
  isOpen,
  onClose,
  campaignPayoutUuid,
}: Props) => {
  const { userUuid } = useProfileUser();
  const { data, isLoading } =
    useApiRouterTypeMARKETINGGetCampaignBonusNormalized(
      userUuid,
      campaignPayoutUuid ?? "",
      {
        query: {
          enabled: !!userUuid && !!campaignPayoutUuid && isOpen,
        },
      }
    );

  const detail = data?.data;
  // First payload only — a cached reopen keeps the values on screen.
  const showSkeleton = isLoading && !detail;

  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full p-4">
        {/* Radix requires a title on every dialog; the visible heading below
            carries the styling, so this one is screen-reader only. */}
        <DrawerTitle className="sr-only">پاداش دریافتی</DrawerTitle>
        <div className="text-xl font-bold text-foreground">پاداش دریافتی</div>

        <div className="mt-4 w-full">
          <ReferralDrawerDataRow title="پاداش دریافتی" isLoading={showSkeleton}>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {detail?.amount}
              </StatefulText>
              <div className="text-sm font-medium text-foreground">
                {detail?.currency_type_meta.persian_name ?? ""}
              </div>
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="ارزش پاداش" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-foreground">
              {detail ? `${formatIrt(detail.value_in_irt)} تومان` : "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="شرح تراکنش" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-foreground">
              {detail?.campaign_title ?? "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow
            title="تاریخ واریز پاداش"
            isLoading={showSkeleton}
          >
            <div className="text-sm font-medium text-muted-foreground">
              {detail ? formatDate(detail.created_at) : "-"}
            </div>
          </ReferralDrawerDataRow>
        </div>

        <Button variant={"secondary"} className="mt-5 w-full" onClick={onClose}>
          متوجه شدم
        </Button>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileRewardDetailDrawer;
