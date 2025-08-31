"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { TextInputField } from "@/app/_components/TextInputField";
import { ErrorMsgField } from "@/app/_components/ErrorMsgField";
import { Button } from "@/app/_components/Button";
import { passwordChangeSchema, type PasswordChange } from "@/app/_types/PasswordChange";
import type { ApiResponse } from "@/app/_types/ApiResponse";

const PasswordChangePage: React.FC = () => {
  const formMethods = useForm<PasswordChange>({
    mode: "onChange",
    resolver: zodResolver(passwordChangeSchema),
  });

  const fieldErrors = formMethods.formState.errors;

  const onSubmit = async (data: PasswordChange) => {
    try {
      const jwt = localStorage.getItem("jwt");
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

      const res = await fetch("/api/change-password", {
        method: "POST",
        headers,
        body: JSON.stringify(data),
      });

      const result: ApiResponse<null> = await res.json();
      
      if (result.success) {
        alert("パスワードを変更しました");
        formMethods.reset();
      } else {
        formMethods.setError("root", { 
          type: "manual",
          message: result.message 
        });
      }
    } catch (error) {
      formMethods.setError("root", { 
        type: "manual",
        message: "パスワード変更に失敗しました" 
      });
    }
  };

  return (
    <main>
      <div className="text-2xl font-bold">
        <FontAwesomeIcon icon={faLock} className="mr-1.5" />
        パスワード変更
      </div>

      <form
        noValidate
        onSubmit={formMethods.handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-y-4 max-w-md"
      >
        <div>
          <label htmlFor="currentPassword" className="mb-1 block font-bold">
            現在のパスワード
          </label>
          <TextInputField
            {...formMethods.register("currentPassword")}
            id="currentPassword"
            type="password"
            placeholder="現在のパスワードを入力"
            disabled={formMethods.formState.isSubmitting}
            error={!!fieldErrors.currentPassword}
            autoComplete="current-password"
          />
          <ErrorMsgField msg={fieldErrors.currentPassword?.message} />
        </div>

        <div>
          <label htmlFor="newPassword" className="mb-1 block font-bold">
            新しいパスワード
          </label>
          <TextInputField
            {...formMethods.register("newPassword")}
            id="newPassword"
            type="password"
            placeholder="新しいパスワードを入力（8文字以上）"
            disabled={formMethods.formState.isSubmitting}
            error={!!fieldErrors.newPassword}
            autoComplete="new-password"
          />
          <ErrorMsgField msg={fieldErrors.newPassword?.message} />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1 block font-bold">
            パスワード確認
          </label>
          <TextInputField
            {...formMethods.register("confirmPassword")}
            id="confirmPassword"
            type="password"
            placeholder="新しいパスワードを再入力"
            disabled={formMethods.formState.isSubmitting}
            error={!!fieldErrors.confirmPassword}
            autoComplete="new-password"
          />
          <ErrorMsgField msg={fieldErrors.confirmPassword?.message} />
        </div>

        <ErrorMsgField msg={fieldErrors.root?.message} />

        <Button
          variant="indigo"
          width="stretch"
          className="tracking-widest"
          isBusy={formMethods.formState.isSubmitting}
          disabled={
            !formMethods.formState.isValid || formMethods.formState.isSubmitting
          }
        >
          パスワード変更
        </Button>
      </form>
    </main>
  );
};

export default PasswordChangePage;
