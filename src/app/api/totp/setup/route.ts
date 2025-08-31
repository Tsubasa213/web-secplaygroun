import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/app/api/_helper/verifyJwt";
import { prisma } from "@/libs/prisma";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import type { ApiResponse } from "@/app/_types/ApiResponse";

// キャッシュを無効化して毎回最新情報を取得
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

interface TotpSetupResponse {
  qrCodeUrl: string;
  secret: string;
}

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

    // TOTPシークレットを生成
    const secret = authenticator.generateSecret();
    
    // QRコード用URLを生成
    const keyUri = authenticator.keyuri(
      user.email,
      "WebSecPlayground",
      secret
    );
    
    // QRコードのデータURLを生成
    const qrCodeUrl = await QRCode.toDataURL(keyUri);

    // シークレットを一時的にデータベースに保存（まだ有効化していない）
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma.user.update as any)({
      where: { id: userId },
      data: { totpSecret: secret },
    });

    const res: ApiResponse<TotpSetupResponse> = {
      success: true,
      payload: {
        qrCodeUrl,
        secret,
      },
      message: "",
    };
    return NextResponse.json(res);

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error";
    console.error(errorMsg);
    
    const res: ApiResponse<null> = {
      success: false,
      payload: null,
      message: "TOTP設定の初期化に失敗しました。",
    };
    return NextResponse.json(res);
  }
}
