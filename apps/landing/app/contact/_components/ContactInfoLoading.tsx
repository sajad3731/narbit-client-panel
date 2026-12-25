import { Skeleton } from "@narbit/uikit";

const ContactInfoLoading = () => {
  return (
    <div className="gagp-y-4 flex flex-1 shrink-0 flex-col lg:justify-between">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="flex w-full items-center gap-x-4 py-1.5 lg:px-6 lg:py-4"
        >
          <Skeleton className="h-14 w-14 rounded-full lg:h-18 lg:w-18" />
          <div>
            <Skeleton className="h-5 w-28 rounded-full lg:h-6" />
            <Skeleton className="mt-2 h-4 w-16 rounded-full lg:h-5" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ContactInfoLoading;
