import { formatNumberWithCommas, toPersianDigits } from "@narbit/utils";
import { forwardRef } from "react";

export interface InvoiceData {
  invoiceId: string;
  date: string;
  fullName: string;
  nationalId: string;
  amount: string;
  sheba: string;
  bankAccountNumber: string;
}

const Invoice = forwardRef<HTMLDivElement, { data: InvoiceData }>(
  ({ data }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          width: "100%",
          backgroundColor: "white",
          position: "relative",
          height: "100%",
          fontFamily: '"Vazirmatn", sans-serif',
          paddingTop: "210px",
          paddingInline: "51px",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> required for html-to-image/PDF capture  */}
        <img
          src="/assets/images/invoice/invoice-bg.png"
          alt=""
          style={{
            width: "210mm",
            height: "297mm",
            position: "absolute",
            top: "0",
            left: "0",
            zIndex: "1",
          }}
        />
        <div
          style={{
            width: "100%",
            paddingTop: "20px",
            paddingInline: "24px",
            position: "relative",
            zIndex: "10",
          }}
        >
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#000000" }}>
            پیش فاکتور
          </div>
          <div
            style={{
              marginTop: "12px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            بدین وسیله به استحضار می‌رساند:
          </div>
          <div style={{ marginTop: "4px", fontSize: "10px", color: "#000000" }}>
            شرکت نمونه به شناسه ملی {toPersianDigits(10000000000)}
          </div>
          <div
            style={{
              marginTop: "4px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            در چارچوب فعالیت‌های قانونی خود در حوزه خرید و فروش رمزارز، این پیش
            فاکتور را بنا به درخواست مشتری ذیل صادر نموده است:
          </div>
          <div
            style={{
              width: "100%",
              marginTop: "14px",
              border: "1px solid #000000",
            }}
          >
            <div
              style={{
                width: "100%",
                paddingTop: "12px",
                paddingBottom: "12px",
                borderBottom: "1px solid #000000",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#000000",
                  opacity: "60%",
                }}
              >
                نام و نام خانوادگی
              </div>
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#000000",
                  opacity: "60%",
                }}
              >
                کد ملی
              </div>
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#000000",
                  opacity: "60%",
                }}
              >
                مبلغ کل (ریال)
              </div>
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#000000",
                  opacity: "60%",
                }}
              >
                شرح کالا یا خدمات
              </div>
            </div>

            <div
              style={{
                width: "100%",
                paddingTop: "12px",
                paddingBottom: "12px",
                borderBottom: "1px solid #000000",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "12px",
                  color: "#000000",
                }}
              >
                {data.fullName}
              </div>
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "12px",
                  color: "#000000",
                }}
              >
                {toPersianDigits(data.nationalId)}
              </div>
              <div
                style={{
                  width: "25%",
                  paddingInline: "8px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "12px",
                  color: "#000000",
                }}
              >
                {toPersianDigits(formatNumberWithCommas(data.amount))}
              </div>
              <div
                style={{
                  width: "25%",
                  paddingInline: "20px",
                  flexShrink: "0",
                  textAlign: "center",
                  fontSize: "12px",
                  color: "#000000",
                }}
              >
                شارژ کیف پول جهت خرید ارز دیجیتال از پلتفرم ناربیت
              </div>
            </div>

            <div
              style={{
                width: "100%",
                paddingTop: "12px",
                paddingBottom: "12px",
                borderBottom: "1px solid #000000",
                paddingInline: "12px",
                display: "flex",
                alignItems: "center",
                columnGap: "40px",
              }}
            >
              <div>
                <span
                  style={{ fontSize: "10px", color: "#000000", opacity: "60%" }}
                >
                  {" "}
                  شماره شبای مقصد::{" "}
                </span>
                <span style={{ fontSize: "10px", color: "#000000" }}>
                  {toPersianDigits(data.sheba)}
                </span>
              </div>

              <div>
                <span
                  style={{ fontSize: "10px", color: "#000000", opacity: "60%" }}
                >
                  {" "}
                  شماره حساب مقصد::{" "}
                </span>
                <span style={{ fontSize: "10px", color: "#000000" }}>
                  {toPersianDigits(data.bankAccountNumber)}
                </span>
              </div>
            </div>

            <div
              style={{
                width: "100%",
                paddingTop: "12px",
                paddingBottom: "12px",
                paddingInline: "12px",
              }}
            >
              <span
                style={{ fontSize: "10px", color: "#000000", opacity: "60%" }}
              >
                {" "}
                نام صاحب حساب:{" "}
              </span>
              <span style={{ fontSize: "10px", color: "#000000" }}>
                شرکت نمونه
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: "14px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            این پیش فاکتور صرفاً به منظور ارائه به بانک و در راستای تسهیل فرآیند
            واریز وجه از حساب شخصی متقاضی به حساب شرکت نمونه
            (مسئولیت محدود) صادر شده است و به هیچ عنوان به منزله فاکتور قطعی،
            تعهد به فروش، یا انجام معامله نهایی تلقی نمی گردد.
          </div>

          <div
            style={{
              marginTop: "4px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            واریز به حساب مذکور با هدف افزایش موجودی کیف پول تومانی حساب کاربری
            متقاضی در ناربیت و جهت خرید ارز دیجیتال از پلتفرم ناربیت می‌باشد.
          </div>

          <div
            style={{
              marginTop: "4px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            پس از انجام موفق تراکنش بانکی و تکمیل عملیات واریز وجه به حساب شرکت
            شرکت نمونه، مبلغ واریز شده مطابق ضوابط سامانه و در چرخه
            پایا، به کیف پول تومانی متقاضی افزوده خواهد شد.
          </div>

          <div
            style={{
              marginTop: "4px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            پس از افزایش موجودی تومانی در کیف پول متقاضی، خرید ارز دیجیتال منوط
            به انجام کلیه فرآیند های قانونی، نظارتی و عملیاتی مربوطه در سامانه
            ناربیت می باشد.
          </div>

          <div
            style={{
              marginTop: "4px",
              fontSize: "10px",
              color: "#000000",
              opacity: "60%",
            }}
          >
            این معرفی نامه و پیش فاکتور، فاقد هرگونه تعهد مالی یا حقوقی مازاد بر
            مفاد مندرج بوده و صرفاً با هدف شفاف سازی مقصد واریز وجه و ارائه
            اطلاعات لازم به آن بانک محترم صادر شده است.
          </div>
        </div>

        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "row-reverse",
            marginTop: "12px",
            position: "relative",
            zIndex: "10",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> required for html-to-image/PDF capture */}
          <img
            src="/assets/images/invoice/sign-2-new.png"
            style={{ height: "204px" }}
            alt=""
          />
        </div>
      </div>
    );
  }
);

Invoice.displayName = "Invoice";

export default Invoice;
