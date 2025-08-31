import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/app/api/_helper/verifyJwt";
import { prisma } from "@/libs/prisma";
import { authenticator } from "otplib";
import { z } from "zod";
import type { ApiResponse } from "@/app/_types/ApiResponse";

// キャッシュを無効化して毎回最新情報を取得
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

const verifyTotpSchema = z.object({
  token: z.string().length(6, "認証コードは6桁で入力してください"),
  secret: z.string().min(1, "シークレットが必要です"),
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
    const result = verifyTotpSchema.safeParse(body);
    
    if (!result.success) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "入力内容が正しくありません。",
      };
      return NextResponse.json(res);
    }

    const { token, secret } = result.data;

    // TOTPトークンを検証
    const isValid = authenticator.verify({
      token,
      secret,
    });

    if (!isValid) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "認証コードが正しくありません。",
      };
      return NextResponse.json(res);
    }

    // 検証成功：二段階認証を有効化
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma.user.update as any)({
      where: { id: userId },
      data: {
        totpSecret: secret,
        totpEnabled: true,
      },
    });

    const res: ApiResponse<null> = {
      success: true,
      payload: null,
      message: "二段階認証が有効になりました。",
    };
    return NextResponse.json(res);

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error";
    console.error(errorMsg);
    
    const res: ApiResponse<null> = {
      success: false,
      payload: null,
      message: "認証コードの確認に失敗しました。",
    };
    return NextResponse.json(res);
  }
}
