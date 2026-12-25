import { Button } from "@narbit/uikit";
import { DrawerOrModal } from "../drawer-or-modal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const payaList = [
  {
    id: 1,
    registration: "۰۳:۴۵ تا ۰۹:۴۵",
    depositTime: "۰۹:۴۵ تا ۱۱:۴۵",
  },
  {
    id: 2,
    registration: "۰۹:۴۵ تا ۱۲:۴۵",
    depositTime: "۱۲:۴۵ تا ۱۴:۴۵",
  },
  {
    id: 3,
    registration: "۱۲:۴۵ تا ۱۸:۴۵",
    depositTime: "۱۸:۴۵ تا ۲۰:۴۵",
  },
  {
    id: 4,
    registration: "۱۸:۴۵ تا ۰۳:۴۵",
    depositTime: "۰۳:۴۵ تا ۰۵:۴۵",
  },
  {
    id: 5,
    registration: "روزهای تعطیل و پنج‌شنبه",
    depositTime: "اولین سیکل روز بعد",
  },
];

const PayaCycleModal = ({ isOpen, onClose }: Props) => {
  return (
    <DrawerOrModal
      title="جدول سیکل‌های پایا"
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[400px]"
    >
      <div className="w-full">
        <div className="flex w-full flex-col items-center">
          <div className="flex w-full items-center justify-between border-b border-muted py-4">
            <div className="text-xs font-bold text-muted-foreground">
              زمان ثبت
            </div>
            <div className="text-xs font-bold text-muted-foreground">
              زمان تقریبی واریز
            </div>
          </div>
          {payaList.map((item) => (
            <div
              key={item.id}
              className="flex w-full items-center justify-between border-b border-muted py-4 last:border-none"
            >
              <div className="text-xs font-bold text-muted-foreground">
                {item.registration}
              </div>
              <div className="text-xs font-bold text-muted-foreground">
                {item.depositTime}
              </div>
            </div>
          ))}
        </div>

        <Button variant="outline" className="mt-4 w-full" onClick={onClose}>
          بازگشت
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default PayaCycleModal;
