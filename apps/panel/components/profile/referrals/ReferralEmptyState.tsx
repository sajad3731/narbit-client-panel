import { EmptyState } from "@/components/profile";
import { Gift, Users } from "lucide-react";

/** No invited friends yet — used by both invite tabs. */
export const RefereesEmptyState = ({
  description,
}: {
  description?: string;
}) => (
  <EmptyState
    icon={Users}
    title="هنوز دوستی دعوت نشده"
    description={
      description ?? "با اشتراک‌گذاری کد دعوت، اولین دوستتان را دعوت کنید."
    }
  />
);

/** No bonus records yet — used by both reward tabs. */
export const RewardsEmptyState = ({
  description,
}: {
  description?: string;
}) => (
  <EmptyState
    icon={Gift}
    title="هنوز پاداشی دریافت نشده"
    description={description}
  />
);
