import { Button } from "@narbit/uikit";
import { AlertTriangle } from "lucide-react";
import { type ReactNode } from "react";

interface Props {
  title?: string;
  discription?: string;
  retryFunction?: () => void;
  image?: ReactNode;
  className?: string;
}

const ApiError = ({
  title,
  discription,
  image,
  retryFunction,
  className,
}: Props) => {
  return (
    <div className={`flex w-full flex-col items-center p-4 ${className}`}>
      {image ?? (
        <AlertTriangle className="h-10 w-10 stroke-1 text-muted-foreground" />
      )}
      <div className="mt-4 text-center text-xs font-semibold text-foreground">
        {title ?? "خطای دریافت اطلاعات"}
      </div>
      <div className="mt-2 text-center text-xs font-medium text-muted-foreground">
        {discription ??
          "دریافت اطلاعات با خطا مواجه شده است. لطفا دوباره تلاش کنید."}
      </div>
      {retryFunction && (
        <Button
          className="mt-4"
          onClick={retryFunction}
          data-attr="error-api-error-retry-btn-retry-request"
          id="error-api-error-retry-btn-retry-request"
        >
          تلاش مجدد
        </Button>
      )}
    </div>
  );
};

export default ApiError;
