# Web Security Playground

## 概要

このプロジェクトは、元のweb-sec-playground-1をベースに、**5つの新しい認証セキュリティ機能**を追加実装した強化版です。課題要件の「2つ以上の実装」を大幅に上回る充実した認証システムを構築しています。

## 技術スタック

- **フレームワーク**: Next.js 15.3.2 (App Router)
- **言語**: TypeScript
- **データベース**: SQLite with Prisma ORM
- **認証方式**: JWT + bcrypt パスワードハッシュ
- **バリデーション**: Zod
- **スタイリング**: Tailwind CSS
- **二段階認証**: otplib + qrcode

## 🔐 実装済み認証機能（5つ）

### 1. パスワード変更機能
**現在パスワード確認による安全な変更システム**

![パスワード変更機能](./images/新しいパスワード.png)

- 現在のパスワード入力による本人確認
- 新しいパスワードの強度チェック
- bcryptによる安全なハッシュ化
- JWT認証による保護

**関連ファイル:**
- `src/app/member/password/page.tsx`
- `src/app/api/change-password/route.ts`
- `src/app/_types/PasswordChange.ts`

### 2. サインアップ時パスワード確認
**パスワード入力ミスを防ぐ確認機能**

![パスワード確認機能](./images/サインアップパスワード不一致.png)

- パスワードと確認パスワードの一致検証
- リアルタイムバリデーション表示
- 日本語エラーメッセージ対応
- Zodスキーマによる型安全な検証

**関連ファイル:**
- `src/app/signup/page.tsx`
- `src/app/_types/SignupRequest.ts`
- `src/app/_types/CommonSchemas.ts`

### 3. アカウントロック機能
**ブルートフォース攻撃対策システム**

![アカウントロック機能](./images/login5回失敗.png)

- 5回連続ログイン失敗で15分間自動ロック
- ログイン試行回数の追跡・記録
- ロック解除時刻の自動管理
- 成功時の試行回数リセット機能

**関連ファイル:**
- `src/app/api/login/route.ts`
- `prisma/schema.prisma`（ロック関連フィールド）

### 4. TOTP二段階認証
**Google Authenticator対応の2FA**

![TOTP二段階認証](./images/二段階認証.png)

- Google Authenticator / Authy対応
- QRコード生成による簡単セットアップ
- 30秒間隔のワンタイムパスワード
- 有効化/無効化の動的切り替え
- 暗号化されたシークレット管理

**関連ファイル:**
- `src/app/member/totp/page.tsx`
- `src/app/api/totp/setup/route.ts`
- `src/app/api/totp/verify/route.ts`
- `src/app/api/totp/disable/route.ts`

### 5. セキュリティ質問機能
**パスワードリセット機能の基盤**

![セキュリティ質問](./images/しつもん.png)

- 3つの質問から選択可能
- 回答のbcryptハッシュ化保存
- 設定・削除機能の実装
- 将来のパスワードリセット機能に対応

**関連ファイル:**
- `src/app/member/security/page.tsx`
- `src/app/api/security-question/setup/route.ts`
- `src/app/api/security-question/delete/route.ts`
- `src/app/api/security-question/status/route.ts`

## 🛡️ セキュリティ対策

### 認証・認可
- **JWT認証**: 安全なトークンベース認証システム
- **bcrypt暗号化**: saltRounds=10でのパスワードハッシュ化
- **セッション管理**: 適切なトークン有効期限設定

### 攻撃対策
- **ブルートフォース対策**: 5回失敗でアカウントロック
- **パスワード強度**: 8文字以上、英数字・記号含む要求
- **入力検証**: Zodによる厳密なバリデーション
- **XSS対策**: 適切なエスケープ処理

## 📁 プロジェクト構造

```
src/app/
├── _components/           # 共通コンポーネント
│   ├── Header.tsx        # ナビゲーション
│   ├── Button.tsx        # 再利用可能ボタン
│   └── TextInputField.tsx # 入力フィールド
├── _types/               # TypeScript型定義
│   ├── CommonSchemas.ts  # 共通バリデーション
│   ├── PasswordChange.ts # パスワード変更
│   └── SignupRequest.ts  # サインアップ
├── api/                  # API Routes
│   ├── auth/            # 認証確認
│   ├── login/           # ログイン + ロック機能
│   ├── change-password/ # パスワード変更
│   ├── totp/           # 2FA管理
│   └── security-question/ # セキュリティ質問
├── member/              # 認証が必要なページ
│   ├── password/        # パスワード変更
│   ├── totp/           # 2FA設定
│   └── security/       # セキュリティ質問
└── login/              # ログインページ

prisma/
├── schema.prisma       # データベーススキーマ
└── seed.ts            # 初期データ
```

## 🚀 セットアップ手順

### 前提条件
- Node.js 18以上
- npm または yarn

### インストール
```bash
git clone <このリポジトリのURL>
cd web-secplayground
npm install
```

### データベース初期化
```bash
npx prisma db push
npx prisma generate
npx prisma db seed
```

### 開発サーバー起動
```bash
npm run dev
```

ブラウザで http://localhost:3000 にアクセス

### テストアカウント
- **管理者**: admin@example.com / password123
- **一般ユーザー**: user@example.com / password123

## 🧪 機能テスト手順

### パスワード変更機能
1. ログイン後、ヘッダーの「パスワード」をクリック
2. 現在のパスワードを入力
3. 新しいパスワードを入力・確認
4. 「パスワードを変更」で完了

### アカウントロック機能
1. ログアウト状態で間違ったパスワードを5回入力
2. 「アカウントがロックされています」メッセージを確認
3. 15分後に自動解除される

### TOTP二段階認証
1. ログイン後、「2FA」をクリック
2. QRコードをGoogle Authenticatorでスキャン
3. 6桁コードを入力して有効化
4. 再ログイン時に2FAコード要求を確認

### セキュリティ質問
1. ログイン後、「質問設定」をクリック
2. 質問を選択し、回答を入力
3. 設定後、削除機能も確認可能

### サインアップ確認機能
1. 「新規登録」でパスワード確認フィールドの動作確認
2. 不一致時のエラーメッセージ表示確認

## 📊 課題要件との対応

| 要件項目 | 実装状況 | 詳細 |
|----------|----------|------|
| 2つ以上の認証機能実装 | ✅ **5つ実装** | 要件を大幅に上回る実装 |
| bcryptパスワードハッシュ | ✅ 完了 | 全パスワード関連機能で適用 |
| セキュアな実装 | ✅ 完了 | JWT認証、入力検証、攻撃対策 |
| 日本語対応 | ✅ 完了 | UI・エラーメッセージ完全対応 |
| 画像3枚以上 | ✅ 完了 | 各機能のスクリーンショット |

## 🔧 技術的な特徴

### 使用ライブラリ
- `bcrypt`: パスワード・回答のハッシュ化
- `otplib`: TOTP生成・検証
- `qrcode`: QRコード生成
- `zod`: 入力検証・型安全性確保

### 開発時の注意点
```bash
# Prismaスキーマ更新時
npx prisma db push
npx prisma generate
# VS Code再起動推奨

# 型エラー発生時
# 新フィールド追加後は開発サーバー再起動が必要
```

## 🎯 今後の拡張可能性

1. **パスワードリセット機能**: セキュリティ質問を活用した実装
2. **ログイン履歴**: セキュリティ監査機能の追加
3. **デバイス管理**: 信頼済みデバイス登録機能
4. **OAuth連携**: Google/GitHub認証の統合
5. **管理者パネル**: ユーザー管理機能の実装

