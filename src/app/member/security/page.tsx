"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faQuestionCircle } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/app/_components/Button";
import { TextInputField } from "@/app/_components/TextInputField";
import { ErrorMsgField } from "@/app/_components/ErrorMsgField";
import { z } from "zod";
import type { ApiResponse } from "@/app/_types/ApiResponse";

const securityQuestionSchema = z.object({
  question: z.string().min(1, "セキュリティ質問を選択してください"),
  answer: z.string().min(1, "回答を入力してください"),
});

type SecurityQuestionForm = z.infer<typeof securityQuestionSchema>;

const securityQuestions = [
  "初めて飼ったペットの名前は？",
  "母親の旧姓は？",
  "初めて住んだ街の名前は？",
  "好きな映画のタイトルは？",
  "小学校の時の親友の名前は？",
  "初めて働いた会社名は？",
];

const SecurityQuestionPage: React.FC = () => {
  const [hasSecurityQuestion, setHasSecurityQuestion] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const formMethods = useForm<SecurityQuestionForm>({
    mode: "onChange",
    resolver: zodResolver(securityQuestionSchema),
  });

  const fieldErrors = formMethods.formState.errors;

  // 現在のセキュリティ質問状態を確認
  useEffect(() => {
    const checkSecurityQuestionStatus = async () => {
      try {
        const jwt = localStorage.getItem("jwt");
        const headers: HeadersInit = {};
        if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

        const res = await fetch("/api/security-question/status", {
          headers,
        });
        const data: ApiResponse<{ hasQuestion: boolean; question?: string }> = await res.json();
        
        if (data.success) {
          setHasSecurityQuestion(data.payload?.hasQuestion || false);
          if (data.payload?.question) {
            formMethods.setValue("question", data.payload.question);
          }
        }
      } catch (error) {
        console.error("セキュリティ質問状態の確認に失敗:", error);
      }
    };

    checkSecurityQuestionStatus();
  }, [formMethods]);

  const onSubmit = async (data: SecurityQuestionForm) => {
    setIsLoading(true);
    
    try {
      const jwt = localStorage.getItem("jwt");
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

      const res = await fetch("/api/security-question/setup", {
        method: "POST",
        headers,
        body: JSON.stringify(data),
      });
      
      const result: ApiResponse<null> = await res.json();
      
      if (result.success) {
        setHasSecurityQuestion(true);
        formMethods.reset({ question: data.question, answer: "" });
        alert("セキュリティ質問を設定しました");
      } else {
        formMethods.setError("root", { 
          type: "manual",
          message: result.message 
        });
      }
    } catch (error) {
      formMethods.setError("root", { 
        type: "manual",
        message: "セキュリティ質問の設定に失敗しました" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("セキュリティ質問を削除しますか？パスワードリセット機能が使用できなくなります。")) {
      return;
    }

    setIsLoading(true);
    
    try {
      const jwt = localStorage.getItem("jwt");
      const headers: HeadersInit = {};
      if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

      const res = await fetch("/api/security-question/delete", {
        method: "DELETE",
        headers,
      });
      
      const result: ApiResponse<null> = await res.json();
      
      if (result.success) {
        setHasSecurityQuestion(false);
        formMethods.reset();
        alert("セキュリティ質問を削除しました");
      } else {
        formMethods.setError("root", { 
          type: "manual",
          message: result.message 
        });
      }
    } catch (error) {
      formMethods.setError("root", { 
        type: "manual",
        message: "セキュリティ質問の削除に失敗しました" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main>
      <div className="text-2xl font-bold">
        <FontAwesomeIcon icon={faQuestionCircle} className="mr-1.5" />
        セキュリティ質問設定
      </div>

      <div className="mt-6 max-w-md">
        <div className="p-4 border rounded-lg mb-6">
          <div className="font-bold text-lg mb-2">現在の状態</div>
          <div className={`text-lg ${hasSecurityQuestion ? 'text-green-600' : 'text-red-600'}`}>
            {hasSecurityQuestion ? '✓ 設定済み' : '✗ 未設定'}
          </div>
          {!hasSecurityQuestion && (
            <div className="text-sm text-gray-600 mt-2">
              セキュリティ質問を設定すると、パスワードを忘れた場合にリセットできます。
            </div>
          )}
        </div>

        <form
          noValidate
          onSubmit={formMethods.handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div>
            <label htmlFor="question" className="mb-1 block font-bold">
              セキュリティ質問
            </label>
            <select
              {...formMethods.register("question")}
              id="question"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-slate-700 focus:outline-none"
              disabled={isLoading}
            >
              <option value="">質問を選択してください</option>
              {securityQuestions.map((question) => (
                <option key={question} value={question}>
                  {question}
                </option>
              ))}
            </select>
            <ErrorMsgField msg={fieldErrors.question?.message} />
          </div>

          <div>
            <label htmlFor="answer" className="mb-1 block font-bold">
              回答
            </label>
            <TextInputField
              {...formMethods.register("answer")}
              id="answer"
              type="text"
              placeholder="回答を入力してください"
              disabled={isLoading}
              error={!!fieldErrors.answer}
              autoComplete="off"
            />
            <ErrorMsgField msg={fieldErrors.answer?.message} />
            <div className="text-xs text-gray-500 mt-1">
              ※ 回答は大文字小文字を区別します。忘れないようにお気をつけください。
            </div>
          </div>

          <ErrorMsgField msg={fieldErrors.root?.message} />

          <div className="flex gap-2">
            <Button
              variant="indigo"
              width="stretch"
              className="tracking-widest"
              isBusy={isLoading}
              disabled={
                !formMethods.formState.isValid || isLoading
              }
            >
              {hasSecurityQuestion ? "更新" : "設定"}
            </Button>
            
            {hasSecurityQuestion && (
              <Button
                variant="indigo"
                onClick={handleDelete}
                disabled={isLoading}
                type="button"
              >
                削除
              </Button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
};

export default SecurityQuestionPage;
