import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const steps = [
  {
    id: 1,
    title: "۱. تعیین مبلغ واریز",
    description: "ابتدا مبلغ موردنظر برای واریز به کیف پول را وارد کنید.",
  },
  {
    id: 2,
    title: "۲. دریافت پیش فاکتور",
    description:
      "فایل پیش‌فاکتور حاوی شناسه واریز و اطلاعات حساب را دانلود کنید.",
  },
  {
    id: 3,
    title: "۳. مراجعه به بانک",
    description:
      "با همراه داشتن پیش‌فاکتور، به بانک بروید و مبلغ را به حساب ناربیت واریز کنید.",
  },
  {
    id: 4,
    title: "۴.  شارژ کیف پول",
    description:
      "پس از واریز و تأیید تراکنش در سیکل پایا، موجودی کیف پول شما به صورت خودکار شارژ می‌شود.",
  },
];

const GuideModal = ({ isOpen, onClose }: Props) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            راهنمای واریز مبالغ بالا
          </div>
          <Button
            variant={"ghost"}
            className="h-6! w-6! p-0!"
            onClick={onClose}
          >
            <X className="h-6! w-6! text-foreground" />
          </Button>
        </div>
      }
      showCloseButton={false}
      dialogContentClassName="max-w-[380px]"
    >
      <div className="w-full pt-6">
        <div className="text-xs font-normal text-foreground">
          برای افزایش موجودی برای مبالغ بالا، کافی است مراحل زیر را دنبال کنید:
        </div>

        <div className="mt-6 flex w-full flex-col gap-y-4">
          {steps.map((item) => (
            <div key={item.id} className="w-full">
              <div className="text-sm font-bold text-foreground">
                {item.title}
              </div>
              <div className="mt-1 text-xs font-normal text-foreground">
                {item.description}
              </div>
            </div>
          ))}
        </div>

        <Button className="mt-6 w-full" onClick={onClose}>
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default GuideModal;
