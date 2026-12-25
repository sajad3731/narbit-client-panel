"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Textarea } from "@narbit/uikit";
import { useForm } from "react-hook-form";
import { type ContactFormValues, contactSchema } from "./contact-schema";
import { useCONTACTSubmitContactMessage } from "@narbit/data";
import { useState } from "react";
import { CircleCheck, TriangleAlert } from "lucide-react";

const ContactForm = () => {
  const [status, setStatus] = useState<"success" | "failed" | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { fullName: "", mobile: "", message: "" },
  });

  const { mutate, isPending } = useCONTACTSubmitContactMessage();

  const onSubmit = (values: ContactFormValues) => {
    mutate(
      {
        data: {
          full_name: values.fullName,
          phone_number: values.mobile,
          message: values.message,
        },
      },
      {
        onSuccess() {
          reset();
          setStatus("success");
        },
        onError() {
          setStatus("failed");
        },
      }
    );
  };

  if (status === "success") {
    return <SuccessMessage />;
  } else if (status === "failed") {
    return <FailedMessage />;
  }

  return (
    <form
      className="flex flex-1 shrink-0 flex-col gap-y-4.5 rounded-2xl bg-primary-foreground p-4 lg:p-6"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="w-full">
        <label
          htmlFor="fullName"
          className="text-sm font-medium text-foreground"
        >
          نام و نام خانوادگی
        </label>
        <Input
          id="fullName"
          autoComplete="name"
          aria-invalid={!!errors.fullName}
          className="mt-2 h-10 w-full bg-transparent"
          {...register("fullName")}
        />
        {errors.fullName && (
          <p className="mt-1 text-xs text-destructive">
            {errors.fullName.message}
          </p>
        )}
      </div>

      <div className="w-full">
        <label htmlFor="mobile" className="text-sm font-medium text-foreground">
          شماره موبایل
        </label>
        <Input
          id="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          dir="ltr"
          aria-invalid={!!errors.mobile}
          maxLength={11}
          className="mt-2 h-10 w-full bg-transparent"
          {...register("mobile")}
        />
        {errors.mobile && (
          <p className="mt-1 text-xs text-destructive">
            {errors.mobile.message}
          </p>
        )}
      </div>

      <div className="w-full">
        <label
          htmlFor="message"
          className="text-sm font-medium text-foreground"
        >
          متن پیام
        </label>
        <Textarea
          id="message"
          aria-invalid={!!errors.message}
          className="mt-2 h-32 w-full resize-none bg-transparent"
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-destructive">
            {errors.message.message}
          </p>
        )}
      </div>

      <Button
        size="lg"
        type="submit"
        className="w-full"
        disabled={isSubmitting || isPending}
      >
        {isSubmitting || isPending ? "در حال ارسال..." : "ارسال پیام"}
      </Button>
    </form>
  );
};

export default ContactForm;

const SuccessMessage = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-primary-foreground p-4 lg:p-6">
      <CircleCheck className="h-10 w-10 text-success" />
      <div className="mt-1 text-xl font-bold text-foreground">ثبت موفق</div>
      <p className="mt-6 text-center text-sm font-medium text-muted-foreground">
        پیام شما با موفقیت ثبت شد.
      </p>
      <p className="text-center text-sm font-medium text-muted-foreground">
        پاسخ شما از طریق ایمیل یا تماس تلفنی به شما اطلاع داده می‌شود.
      </p>
    </div>
  );
};

const FailedMessage = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-primary-foreground p-4 lg:p-6">
      <TriangleAlert className="h-10 w-10 text-destructive" />
      <div className="mt-1 text-xl font-bold text-foreground">خطا در ارسال</div>
      <p className="mt-6 text-center text-sm font-medium text-muted-foreground">
        ارسال پیام شما با خطا مواجه شد
      </p>
      <p className="text-center text-sm font-medium text-muted-foreground">
        لطفا دقایقی دیگر دوباره تلاش کنید یا با پشتیبانی تماس بگیرید.
      </p>
    </div>
  );
};
