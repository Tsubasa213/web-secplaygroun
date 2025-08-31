import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/libs/prisma";
import bcrypt from "bcrypt";
import { verifyJwt } from "@/app/api/_helper/verifyJwt";
import { passwordChangeSchema } from "@/app/_types/PasswordChange";
import type { ApiResponse } from "@/app/_types/ApiResponse";

// キャッシュを無効化して毎回最新情報を取得
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    // リクエストボディの検証
    const body = await req.json();
    const result = passwordChangeSchema.safeParse(body);
    
    if (!result.success) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "リクエストボディの形式が不正です。",
      };
      return NextResponse.json(res);
    }

    const { currentPassword, newPassword } = result.data;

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

    // ユーザー情報を取得
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "ユーザーが見つかりません。",
      };
      return NextResponse.json(res);
    }

    // 現在のパスワード確認
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "現在のパスワードが正しくありません。",
      };
      return NextResponse.json(res);
    }

    // 新しいパスワードをハッシュ化
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // パスワード更新
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    const res: ApiResponse<null> = {
      success: true,
      payload: null,
      message: "パスワードを更新しました。",
    };
    return NextResponse.json(res);

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error";
    console.error(errorMsg);
    
    const res: ApiResponse<null> = {
      success: false,
      payload: null,
      message: "パスワード変更のサーバサイドの処理に失敗しました。",
    };
    return NextResponse.json(res);
  }
}
