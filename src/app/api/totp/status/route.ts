import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/app/api/_helper/verifyJwt";
import { prisma } from "@/libs/prisma";
import type { ApiResponse } from "@/app/_types/ApiResponse";

// キャッシュを無効化して毎回最新情報を取得
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

export async function GET(req: NextRequest) {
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

    // ユーザー情報を取得
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totpEnabled: true },
    });

    if (!user) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "ユーザーが見つかりません。",
      };
      return NextResponse.json(res);
    }

    const res: ApiResponse<{ enabled: boolean }> = {
      success: true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      payload: { enabled: (user as any).totpEnabled || false },
      message: "",
    };
    return NextResponse.json(res);

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error";
    console.error(errorMsg);
    
    const res: ApiResponse<null> = {
      success: false,
      payload: null,
      message: "TOTP状態の確認に失敗しました。",
    };
    return NextResponse.json(res);
  }
}
