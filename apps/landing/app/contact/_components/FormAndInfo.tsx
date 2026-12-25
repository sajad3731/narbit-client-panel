import { Suspense } from "react";
import ContactForm from "./ContactForm";
import ContactInfo from "./ContactInfo";
import ContactInfoLoading from "./ContactInfoLoading";

const FormAndInfo = () => {
  return (
    <div className="mx-auto mt-6 flex w-full max-w-[1072px] flex-col items-stretch gap-x-4 gap-y-6 px-4 pb-4 lg:flex-row lg:pb-10">
      <ContactForm />
      <Suspense fallback={<ContactInfoLoading />}>
        <ContactInfo />
      </Suspense>
    </div>
  );
};

export default FormAndInfo;
