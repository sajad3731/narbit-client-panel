import { FileSearch } from "lucide-react";
import { type ReactNode } from "react";

interface Props {
  icon?: ReactNode;
  description?: string;
  actionButton?: ReactNode;
}

const NoData = ({ icon, description, actionButton }: Props) => {
  return (
    <div className="flex w-full flex-col items-center gap-y-4 py-6">
      {icon ?? (
        <FileSearch className="h-10 w-10 stroke-1 text-muted-foreground" />
      )}
      <div className="text-center text-xs font-semibold text-foreground">
        {description ?? "داده‌ای یافت نشد"}
      </div>
      {actionButton}
    </div>
  );
};

export default NoData;
