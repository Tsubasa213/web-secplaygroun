"use client";

import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShield, faQrcode, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/app/_components/Button";
import { TextInputField } from "@/app/_components/TextInputField";
import { ErrorMsgField } from "@/app/_components/ErrorMsgField";
import type { ApiResponse } from "@/app/_types/ApiResponse";
import Image from "next/image";

interface TotpSetupResponse {
  qrCodeUrl: string;
  secret: string;
}

const TotpSetupPage: React.FC = () => {
  const [step, setStep] = useState<'initial' | 'setup' | 'verify'>('initial');
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [totpEnabled, setTotpEnabled] = useState(false);

  // 現在の二段階認証状態を確認
  useEffect(() => {
    const checkTotpStatus = async () => {
      try {
        const jwt = localStorage.getItem("jwt");
        const headers: HeadersInit = {};
        if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

        const res = await fetch("/api/totp/status", {
          headers,
        });
        const data: ApiResponse<{ enabled: boolean }> = await res.json();
        
        if (data.success) {
          setTotpEnabled(data.payload?.enabled || false);
        }
      } catch (error) {
        console.error("TOTP状態の確認に失敗:", error);
      }
    };

    checkTotpStatus();
  }, []);

  // QRコード生成
  const handleSetupTotp = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const jwt = localStorage.getItem("jwt");
      const headers: HeadersInit = {};
      if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

      const res = await fetch("/api/totp/setup", {
        method: "POST",
        headers,
      });
      
      const data: ApiResponse<TotpSetupResponse> = await res.json();
      
      if (data.success && data.payload) {
        setQrCodeUrl(data.payload.qrCodeUrl);
        setSecret(data.payload.secret);
        setStep('setup');
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError("二段階認証の設定に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  // 二段階認証の有効化確認
  const handleVerifyTotp = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const jwt = localStorage.getItem("jwt");
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

      const res = await fetch("/api/totp/verify", {
        method: "POST",
        headers,
        body: JSON.stringify({
          token: verificationCode,
          secret: secret,
        }),
      });
      
      const data: ApiResponse<null> = await res.json();
      
      if (data.success) {
        setTotpEnabled(true);
        setStep('initial');
        setVerificationCode('');
        alert("二段階認証が有効になりました！");
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError("認証コードの確認に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  // 二段階認証の無効化
  const handleDisableTotp = async () => {
    if (!confirm("二段階認証を無効にしますか？セキュリティが低下します。")) {
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const jwt = localStorage.getItem("jwt");
      const headers: HeadersInit = {};
      if (jwt) headers["Authorization"] = `Bearer ${jwt}`;

      const res = await fetch("/api/totp/disable", {
        method: "POST",
        headers,
      });
      
      const data: ApiResponse<null> = await res.json();
      
      if (data.success) {
        setTotpEnabled(false);
        alert("二段階認証が無効になりました");
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError("二段階認証の無効化に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main>
      <div className="text-2xl font-bold">
        <FontAwesomeIcon icon={faShield} className="mr-1.5" />
        二段階認証設定
      </div>

      <div className="mt-6 max-w-md">
        {step === 'initial' && (
          <div className="space-y-4">
            <div className="p-4 border rounded-lg">
              <div className="font-bold text-lg mb-2">現在の状態</div>
              <div className={`text-lg ${totpEnabled ? 'text-green-600' : 'text-red-600'}`}>
                {totpEnabled ? '✓ 有効' : '✗ 無効'}
              </div>
            </div>

            {!totpEnabled ? (
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  二段階認証を有効にすると、ログイン時にスマートフォンアプリからの6桁コードが必要になります。
                </div>
                <Button
                  variant="indigo"
                  onClick={handleSetupTotp}
                  isBusy={isLoading}
                  disabled={isLoading}
                >
                  二段階認証を設定する
                </Button>
              </div>
            ) : (
              <Button
                variant="indigo"
                onClick={handleDisableTotp}
                isBusy={isLoading}
                disabled={isLoading}
              >
                二段階認証を無効にする
              </Button>
            )}
          </div>
        )}

        {step === 'setup' && (
          <div className="space-y-4">
            <div className="text-center">
              <FontAwesomeIcon icon={faQrcode} className="text-4xl mb-4" />
              <div className="font-bold text-lg mb-2">QRコードをスキャン</div>
              <div className="text-sm text-gray-600 mb-4">
                Google Authenticator または Authy でQRコードを読み取ってください
              </div>
              
              {qrCodeUrl && (
                <div className="mb-4">
                  <Image
                    src={qrCodeUrl} 
                    alt="TOTP QR Code" 
                    width={200}
                    height={200}
                    className="mx-auto border rounded-lg"
                    unoptimized
                  />
                </div>
              )}
              
              <div className="text-xs text-gray-500 mb-4">
                QRコードが読み取れない場合は、以下のキーを手動で入力してください：<br/>
                <code className="bg-gray-100 px-2 py-1 rounded">{secret}</code>
              </div>
            </div>
            
            <Button
              variant="indigo"
              onClick={() => setStep('verify')}
            >
              次へ：認証コードを入力
            </Button>
          </div>
        )}

        {step === 'verify' && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="font-bold text-lg mb-2">認証コードを入力</div>
              <div className="text-sm text-gray-600 mb-4">
                アプリに表示された6桁のコードを入力してください
              </div>
            </div>
            
            <div>
              <input
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="123456"
                type="text"
                maxLength={6}
                className="w-full text-center text-2xl tracking-widest border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-slate-700 focus:outline-none"
                disabled={isLoading}
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="indigo"
                onClick={() => setStep('setup')}
                disabled={isLoading}
                className="flex-1"
              >
                戻る
              </Button>
              <Button
                variant="indigo"
                onClick={handleVerifyTotp}
                isBusy={isLoading}
                disabled={isLoading || verificationCode.length !== 6}
                className="flex-1"
              >
                確認
              </Button>
            </div>
          </div>
        )}

        <ErrorMsgField msg={error} />
      </div>
    </main>
  );
};

export default TotpSetupPage;
