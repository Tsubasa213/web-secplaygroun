import { prisma } from "@/libs/prisma";
import { loginRequestSchema } from "@/app/_types/LoginRequest";
import { userProfileSchema } from "@/app/_types/UserProfile";
import type { UserProfile } from "@/app/_types/UserProfile";
import type { ApiResponse } from "@/app/_types/ApiResponse";
import { NextResponse, NextRequest } from "next/server";
import { createSession } from "@/app/api/_helper/createSession";
import { createJwt } from "@/app/api/_helper/createJwt";
import { AUTH } from "@/config/auth";
import bcrypt from "bcrypt";

// キャッシュを無効化して毎回最新情報を取得
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

export const POST = async (req: NextRequest) => {
  try {
    const result = loginRequestSchema.safeParse(await req.json());
    if (!result.success) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "リクエストボディの形式が不正です。",
      };
      return NextResponse.json(res);
    }
    const loginRequest = result.data;

    const user = await prisma.user.findUnique({
      where: { email: loginRequest.email },
    });
    if (!user) {
      // 💀 このアカウント（メールアドレス）の有効無効が分かってしまう。
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: "このメールアドレスは登録されていません。",
        // message: "メールアドレスまたはパスワードの組み合わせが正しくありません。",
      };
      return NextResponse.json(res);
    }

    // アカウントロック状態の確認
    const now = new Date();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userWithLockFields = user as any;
    if (userWithLockFields.lockedUntil && userWithLockFields.lockedUntil > now) {
      const res: ApiResponse<null> = {
        success: false,
        payload: null,
        message: `アカウントがロックされています。${userWithLockFields.lockedUntil.toLocaleString('ja-JP')}まで待ってください。`,
      };
      return NextResponse.json(res);
    }

    // パスワードの検証
    // bcrypt でハッシュ化したパスワードを検証
    const isValidPassword = await bcrypt.compare(loginRequest.password, user.password);
    if (!isValidPassword) {
      // ログイン失敗回数を増加
      const newAttempts = (userWithLockFields.loginAttempts || 0) + 1;
      const maxAttempts = 5; // 5回でロック
      const lockDuration = 15 * 60 * 1000; // 15分間ロック

      if (newAttempts >= maxAttempts) {
        // アカウントをロック
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (prisma.user.update as any)({
          where: { id: user.id },
          data: {
            loginAttempts: newAttempts,
            lockedUntil: new Date(now.getTime() + lockDuration),
          },
        });

        const res: ApiResponse<null> = {
          success: false,
          payload: null,
          message: `${maxAttempts}回連続でログインに失敗したため、アカウントが15分間ロックされました。`,
        };
        return NextResponse.json(res);
      } else {
        // 失敗回数のみ更新
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (prisma.user.update as any)({
          where: { id: user.id },
          data: { loginAttempts: newAttempts },
        });

        const res: ApiResponse<null> = {
          success: false,
          payload: null,
          message: `メールアドレスまたはパスワードの組み合わせが正しくありません。（残り${maxAttempts - newAttempts}回）`,
        };
        return NextResponse.json(res);
      }
    }

    // ログイン成功時はカウンターとロックをリセット
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma.user.update as any)({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
      },
    });

    const tokenMaxAgeSeconds = 60 * 60 * 3; // 3時間

    if (AUTH.isSession) {
      // ■■ セッションベース認証の処理 ■■
      await createSession(user.id, tokenMaxAgeSeconds);
      const res: ApiResponse<UserProfile> = {
        success: true,
        payload: userProfileSchema.parse(user), // 余分なプロパティを削除
        message: "",
      };
      return NextResponse.json(res);
    } else {
      // ■■ トークンベース認証の処理 ■■
      const jwt = await createJwt(user, tokenMaxAgeSeconds);
      const res: ApiResponse<string> = {
        success: true,
        payload: jwt,
        message: "",
      };
      return NextResponse.json(res);
    }
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : "Internal Server Error";
    console.error(errorMsg);
    const res: ApiResponse<null> = {
      success: false,
      payload: null,
      message: "ログインのサーバサイドの処理に失敗しました。",
    };
    return NextResponse.json(res);
  }
};
