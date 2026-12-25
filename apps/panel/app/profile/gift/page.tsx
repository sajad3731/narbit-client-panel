"use client";

import { Button, Input, Spinner } from "@narbit/uikit";
import { Clipboard } from "lucide-react";
import GiftHistory from "./_components/GiftHistory";
import { ThemedImage } from "@/app/_components/themed-image";
import {
  getApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryKey,
  useApiRouterTypeMARKETINGClaimGiftCode,
} from "@narbit/data";
import { type Dispatch, type SetStateAction, useState } from "react";
import { useProfileUser } from "@/components/profile";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateUserBalances } from "@/lib/api";
import { FeatureGuard } from "@/components/features";
import KycRequired from "./_components/KycRequired";

const pasteFromClipboard = async (setCode: (value: string) => void) => {
  try {
    const text = await navigator.clipboard.readText();
    if (text) setCode(text.trim());
  } catch {
    toast.error("امکان خواندن کلیپ‌بورد وجود ندارد.");
  }
};

const GiftPage = () => {
  const { userUuid, kycLevel } = useProfileUser();
  const queryClient = useQueryClient();
  const { mutate, isPending } = useApiRouterTypeMARKETINGClaimGiftCode();
  const [inputError, setInputError] = useState("");

  const submitCode = (codeValue: string) => {
    mutate(
      {
        userUuid,
        data: {
          code: codeValue,
        },
      },
      {
        onSuccess() {
          toast.success("هدیه شما دریافت شد.");
          void queryClient.invalidateQueries({
            queryKey:
              getApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryKey(userUuid),
          });
          // The claim credits the wallet, so the payouts list is not the only
          // stale read — every ledger query is.
          void invalidateUserBalances(queryClient, userUuid);
        },

        onError(error) {
          if (
            error.detail &&
            "display_type" in error.detail &&
            error.detail.display_type === "ACTION"
          ) {
            if ("message_fa" in error.detail) {
              setInputError(error.detail.message_fa);
            }
          }
        },
      }
    );
  };

  return (
    <FeatureGuard feature="PROFILE_GIFT">
      <div className="w-full lg:w-[685px]">
        <div className="hidden w-full lg:block">
          <Desktop
            submitCode={submitCode}
            isPending={isPending}
            inputError={inputError}
            setInputError={setInputError}
          />
        </div>
        <div className="w-full lg:hidden">
          <Mobile
            submitCode={submitCode}
            isPending={isPending}
            inputError={inputError}
            setInputError={setInputError}
          />
        </div>
      </div>

      <KycRequired isOpen={kycLevel === "BASIC"} onClose={() => {}} />
    </FeatureGuard>
  );
};

export default GiftPage;

const Desktop = ({
  submitCode,
  isPending,
  inputError,
  setInputError,
}: {
  submitCode: (codeValue: string) => void;
  isPending: boolean;
  inputError: string;
  setInputError: Dispatch<SetStateAction<string>>;
}) => {
  const [code, setCode] = useState("");

  const submitHandler = () => {
    submitCode(code);
  };

  return (
    <div className="w-full">
      <div className="relative w-full overflow-hidden rounded-3xl bg-background p-6">
        <ThemedImage
          src={"/assets/images/gift/profile-gift-image.webp"}
          width={650}
          height={230}
          alt=""
          className="absolute bottom-0 left-0 z-1 h-[230px] w-[650px] object-cover"
        />
        <div className="relative z-2 w-[350px]">
          <div className="text-base font-bold text-foreground">دریافت هدیه</div>

          <div className="mt-2 text-xs font-normal text-muted-foreground">
            کد هدیه دریافتی خود را در کادر زیر وارد کنید
          </div>

          <div className="mt-4 text-sm font-medium text-foreground">
            کد هدیه
          </div>

          <div className="mt-2 flex h-12 w-full items-center gap-x-2 rounded-md border border-input pl-3">
            <Input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setInputError("");
              }}
              className="h-full border-none! bg-transparent p-0! pr-3! text-lg! outline-none!"
              id="profile-gift-code-input-enter-gift-code"
              data-attr="profile-gift-code-input-enter-gift-code"
            />
            <Button
              variant={"ghost"}
              className="h-4! w-4! p-0!"
              onClick={() => pasteFromClipboard(setCode)}
              data-attr="profile-gift-code-paste-btn-paste-gift-code"
              id="profile-gift-code-paste-btn-paste-gift-code"
            >
              <Clipboard className="h-4! w-4! text-muted-foreground" />
            </Button>
          </div>

          {!!inputError && (
            <div className="mt-2 text-sm font-medium text-destructive">
              {inputError}
            </div>
          )}

          <Button
            className="mt-4 w-full"
            disabled={code === "" || isPending}
            onClick={submitHandler}
            data-attr="profile-gift-submit-btn-redeem-gift-code"
            id="profile-gift-submit-btn-redeem-gift-code"
          >
            {isPending ? <Spinner /> : " دریافت هدیه"}
          </Button>
        </div>
      </div>

      <div className="mt-4 w-full">
        <GiftHistory isMobile={false} />
      </div>
    </div>
  );
};

const Mobile = ({
  submitCode,
  isPending,
  inputError,
  setInputError,
}: {
  submitCode: (codeValue: string) => void;
  isPending: boolean;
  inputError: string;
  setInputError: Dispatch<SetStateAction<string>>;
}) => {
  const [code, setCode] = useState("");

  const submitHandler = () => {
    submitCode(code);
  };
  return (
    <div className="w-full pt-4">
      <div className="text-base font-bold text-foreground">دریافت هدیه</div>

      <div className="mt-4 text-sm font-medium text-foreground">
        کد هدیه را وارد کنید
      </div>

      <div className="mt-2 flex h-12 w-full items-center gap-x-2 rounded-md border border-input pl-3">
        <Input
          className="h-full border-none! bg-transparent p-0! pr-3! text-lg! outline-none!"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setInputError("");
          }}
          id="profile-gift-mobile-code-input-enter-gift-code"
          data-attr="profile-gift-mobile-code-input-enter-gift-code"
        />
        <Button
          variant={"ghost"}
          className="h-4! w-4! p-0!"
          onClick={() => pasteFromClipboard(setCode)}
          data-attr="profile-gift-mobile-code-paste-btn-paste-gift-code"
          id="profile-gift-mobile-code-paste-btn-paste-gift-code"
        >
          <Clipboard className="h-4! w-4! text-muted-foreground" />
        </Button>
      </div>

      {!!inputError && (
        <div className="mt-2 text-sm font-medium text-destructive">
          {inputError}
        </div>
      )}

      <Button
        size={"lg"}
        className="mt-4 w-full"
        disabled={code === "" || isPending}
        onClick={submitHandler}
        data-attr="profile-gift-mobile-submit-btn-redeem-gift-code"
        id="profile-gift-mobile-submit-btn-redeem-gift-code"
      >
        {isPending ? <Spinner /> : " دریافت هدیه"}
      </Button>

      <div className="mt-8 w-full">
        <GiftHistory isMobile />
      </div>
    </div>
  );
};
