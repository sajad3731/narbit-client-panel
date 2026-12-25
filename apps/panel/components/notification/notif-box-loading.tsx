import { Skeleton } from "@narbit/uikit";

const NotifBoxLoading = () => {
  return (
    <div
      className="custom-scroll w-full bg-background p-0 md:h-[60vh] md:overflow-y-auto md:p-4"
      style={{ direction: "rtl" }}
    >
      <div className="flex w-full items-center justify-between">
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
      <div className="mt-4 flex items-center gap-x-2">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <div className="mt-4 w-full">
        <Skeleton className="h-4 w-12 rounded-full" />
        <div className="w-full">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border py-6 last:border-none"
            >
              <div className="flex flex-1 items-center gap-x-2">
                <Skeleton className="h-9 w-9 rounded-full" />

                <div className="flex-1">
                  <div className="text-sm font-bold text-foreground">
                    <Skeleton className="h-5 w-20 rounded-lg" />
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-muted-foreground">
                    <Skeleton className="h-4 w-3/4 rounded-lg" />
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-muted-foreground">
                    <Skeleton className="h-4 w-12 rounded-lg" />
                  </div>
                </div>
              </div>
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 w-full">
        <Skeleton className="h-4 w-12 rounded-full" />
        <div className="w-full">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border py-6 last:border-none"
            >
              <div className="flex flex-1 items-center gap-x-2">
                <Skeleton className="h-9 w-9 rounded-full" />

                <div className="flex-1">
                  <div className="text-sm font-bold text-foreground">
                    <Skeleton className="h-5 w-20 rounded-lg" />
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-muted-foreground">
                    <Skeleton className="h-4 w-3/4 rounded-lg" />
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-muted-foreground">
                    <Skeleton className="h-4 w-12 rounded-lg" />
                  </div>
                </div>
              </div>
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotifBoxLoading;
