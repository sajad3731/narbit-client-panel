import { DrawerOrModal } from "@/components/drawer-or-modal";
import {
  type GetLegalIdentityOutputDTOV1,
  type GetLegalIdentityOutputDTOV1LegalType,
} from "@narbit/data";
import { cn } from "@narbit/uikit";
import { formatDate, formatNumberWithCommas } from "@narbit/utils";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  info: GetLegalIdentityOutputDTOV1;
}

const findLegalTypeText = (
  value: GetLegalIdentityOutputDTOV1LegalType | undefined
) => {
  switch (value) {
    case "COOPERATIVE":
      return "شرکت تعاونی";
    case "GENERAL_PARTNERSHIP":
      return "شرکت تضامنی";
    case "LIMITED_LIABILITY":
      return "شرکت با مسئولیت محدود";
    case "PRIVATE_JOINT_STOCK":
      return "شرکت سهامی خاص";
    case "PROPORTIONAL_PARTNERSHIP":
      return "شرکت نسبی";
    case "PUBLIC_JOINT_STOCK":
      return "شرکت سهامی عام";

    default:
      return "-";
  }
};

const OrganizationInfoModal = ({ isOpen, onClose, info }: Props) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      title={
        <div className="flex w-full justify-between">
          <div className="text-xl font-bold text-primary">اطلاعات شرکت</div>

          <button
            type="button"
            onClick={onClose}
            data-attr="profile-organization-info-modal-close-btn-close-modal"
            id="profile-organization-info-modal-close-btn-close-modal"
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label="بستن"
            autoFocus={false}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      dialogContentClassName="max-w-[600px]"
      showCloseButton={false}
    >
      <div className="custom-scroll flex max-h-[60dvh] w-full flex-row flex-wrap items-stretch gap-6 overflow-y-auto pt-4">
        <DataItem title="نام شرکت" value={info.name} />
        <DataItem
          title="شماره ثبت شرکت"
          value={info.registration_number ?? "-"}
        />
        <DataItem title="آدرس شرکت" value={info.address ?? "-"} />
        <DataItem title="کد اقتصادی" value={info.economic_code ?? "-"} />
        <DataItem
          title="استان و شهر"
          value={`${info.province} ، ${info.city}`}
        />
        <DataItem title="کد پستی" value={info.postal_code ?? "-"} />
        <DataItem
          title="تاریخ ثبت"
          value={
            info.registration_date
              ? formatDate(info.registration_date, {})
              : "-"
          }
        />
        <DataItem
          title="نوع سهامی شرکت"
          value={findLegalTypeText(info.legal_type)}
        />
        <DataItem
          title="وضعیت فعالیت شرکت"
          value={
            info.registry_activity_status_type === "ACTIVE" ? "فعال" : "غیرفعال"
          }
        />
        <DataItem
          title="کد وضعیت فعالیت"
          value={info.activity_status_code ?? "-"}
        />

        <DataItem
          title="سرمایه ثبت شده"
          value={
            info.registered_capital
              ? `${formatNumberWithCommas(info.registered_capital)} ریال`
              : "-"
          }
        />
        <DataItem title="کد سهامی شرکت" value={info.share_code ?? "-"} />
        <DataItem
          title="شرح حق امضاء شرکت"
          value={info.signature_authority_description ?? "-"}
          isFullscreen
        />
        <DataItem
          title="موضوع فعالیت شرکت"
          value={info.activity_subject ?? "-"}
          isFullscreen
        />
      </div>
    </DrawerOrModal>
  );
};

export default OrganizationInfoModal;

const DataItem = ({
  title,
  value,
  isFullscreen,
}: {
  title: string;
  value: string | number;
  isFullscreen?: boolean;
}) => {
  return (
    <div
      className={cn(
        "w-full lg:w-[calc(50%-12px)]",
        isFullscreen && "lg:w-full"
      )}
    >
      <div className="text-xs font-normal text-muted-foreground">{title}</div>
      <div className="mt-1 text-sm font-bold text-foreground">{value}</div>
    </div>
  );
};
