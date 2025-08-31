import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/app/api/_helper/verifyJwt";
import { prisma } from "@/libs/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";
import type { ApiResponse } from "@/app/_types/ApiResponse";

// キャッシュを無効化して毎回最新情報を取得
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

const securityQuestionSchema = z.object({
  question: z.string().min(1, "セキュリティ質問を選択してください"),
  answer: z.string().min(1, "回答を入力してください"),
});

export async function POST(req: NextRequest) {
  try {
    // JWT認証
    const userId = await verifyJwt(req);
    
    if (!userId) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "認証に失敗しました。",
      };
      return NextResponse.json(res);
    }

    // リクエストボディの検証
    const body = await req.json();
    const result = securityQuestionSchema.safeParse(body);
    
    if (!result.success) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "入力内容が正しくありません。",
      };
      return NextResponse.json(res);
    }

    const { question, answer } = result.data;

    // 回答をハッシュ化（セキュリティのため）
    const saltRounds = 10;
    const hashedAnswer = await bcrypt.hash(answer.toLowerCase().trim(), saltRounds);

    // セキュリティ質問を保存
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma.user.update as any)({
      where: { id: userId },
      data: {
        securityQuestion: question,
        securityAnswer: hashedAnswer,
      },
    });

    const res: ApiResponse<null> = {
      success: true,
      payload: null,
      message: "セキュリティ質問を設定しました。",
    };
    return NextResponse.json(res);

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error";
    console.error(errorMsg);
    
    const res: ApiResponse<null> = {
      success: false,
      payload: null,
      message: "セキュリティ質問の設定に失敗しました。",
    };
    return NextResponse.json(res);
  }
}
