import { Button, Drawer, DrawerContent, DrawerTitle } from "@narbit/uikit";
import { formatDate } from "@narbit/utils";
import type { ReferralItemDTOV1 } from "@narbit/data";
import { ReferralDrawerDataRow } from "@/components/profile/referrals/ReferralDrawerDataRow";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /**
   * The referee being inspected; null while the drawer is closed.
   *
   * There is no referee-detail endpoint, so the drawer renders the list row
   * the parent already holds rather than refetching.
   */
  referral?: ReferralItemDTOV1 | null;
}

const MobileInviteDetailDrawer = ({ isOpen, onClose, referral }: Props) => {
  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full p-4">
        {/* Radix requires a title on every dialog; the visible heading below
            carries the styling, so this one is screen-reader only. */}
        <DrawerTitle className="sr-only">کاربر دعوت شده</DrawerTitle>
        <div className="text-xl font-bold text-foreground">کاربر دعوت شده</div>

        <div className="mt-4 w-full">
          <ReferralDrawerDataRow title="شماره کاربر دعوت شده">
            <div
              className="text-right text-sm font-medium text-foreground"
              dir="ltr"
            >
              {referral?.masked_phone ?? "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="تاریخ دعوت">
            <div className="text-sm font-medium text-muted-foreground">
              {referral ? formatDate(referral.referral_created_at) : "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="وضعیت">
            <div
              className={`text-sm font-medium ${
                referral?.is_more_than_basic_kyc
                  ? "text-[#22C55E]"
                  : "text-muted-foreground"
              }`}
            >
              {referral?.is_more_than_basic_kyc
                ? "احراز هویت موفق"
                : "در انتظار احراز هویت"}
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

export default MobileInviteDetailDrawer;
