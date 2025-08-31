# Web Security Playground - 認証機能強化版

## 概要

このプロジェクトは、元のweb-sec-playground-1に対して、**5つの新しい認証セキュリティ機能**を追加実装した強化版です。課題要件の「2つ以上の実装」を大幅に上回る充実した認証システムを構築しています。

## 技術スタック

- **フレームワーク**: Next.js 15.3.2 (App Router)
- **言語**: TypeScript
- **データベース**: SQLite with Prisma ORM
- **認証**: JWT + bcrypt パスワードハッシュ
- **バリデーション**: Zod
- **スタイリング**: Tailwind CSS
- **二段階認証**: otplib + qrcode

## 🔐 実装した認証機能（5つ）

### 1. パスワード変更機能
**安全な現在パスワード確認後の変更システム**

![パスワード変更機能のスクリーンショット](./images/新しいパスワード.png)

- 現在のパスワード入力による本人確認
- 新しいパスワードの強度チェック
- bcryptによる安全なハッシュ化
- JWT認証による保護

**実装ファイル:**
- `src/app/member/password/page.tsx` - UI
- `src/app/api/change-password/route.ts` - API
- `src/app/_types/PasswordChange.ts` - 型定義

### 2. サインアップ時パスワード確認
**パスワード入力ミスを防ぐ確認機能**

![パスワード確認機能のスクリーンショット](./images/サインアップパスワード不一致.png)

- パスワードと確認パスワードの一致検証
- リアルタイムバリデーション
- 日本語エラーメッセージ
- Zodスキーマによる型安全な検証

**実装ファイル:**
- `src/app/signup/page.tsx` - UI強化
- `src/app/_types/SignupRequest.ts` - バリデーション
- `src/app/_types/CommonSchemas.ts` - 日本語メッセージ

### 3. アカウントロック機能
**ブルートフォース攻撃対策**

![アカウントロック機能のスクリーンショット](./images/login5回失敗.png)

- 5回ログイン失敗で15分間アカウントロック
- ログイン試行回数の追跡
- ロック解除時刻の管理
- 成功時の試行回数リセット

**実装ファイル:**
- `src/app/api/login/route.ts` - ロック機能
- `prisma/schema.prisma` - DB設計
- ログイン試行管理システム

### 4. TOTP二段階認証
**Google Authenticator対応の2FA**

![TOTP二段階認証のスクリーンショット](./images/二段階認証.png)

- Google Authenticator / Authy対応
- QRコード生成による簡単セットアップ
- 30秒間隔のワンタイムパスワード
- 有効化/無効化の切り替え
- 安全なシークレット管理

**実装ファイル:**
- `src/app/member/totp/page.tsx` - UI
- `src/app/api/totp/setup/route.ts` - セットアップ
- `src/app/api/totp/verify/route.ts` - 検証
- `src/app/api/totp/disable/route.ts` - 無効化

### 5. セキュリティ質問
**パスワードリセット機能基盤**

![セキュリティ質問のスクリーンショット](./images/しつもん.png)

- 3つの質問から選択可能
- 回答のbcryptハッシュ化保存
- 設定・削除機能
- 将来のパスワードリセット機能の基盤

**実装ファイル:**
- `src/app/member/security/page.tsx` - UI
- `src/app/api/security-question/setup/route.ts` - 設定
- `src/app/api/security-question/delete/route.ts` - 削除
- `src/app/api/security-question/status/route.ts` - 状態確認

## 🛡️ セキュリティ対策

### パスワードセキュリティ
- **bcrypt**: saltRounds=10でのハッシュ化
- **パスワード強度**: 8文字以上、英数字・記号含む
- **確認入力**: タイポ防止機能

### アクセス制御
- **JWT認証**: 安全なトークンベース認証
- **セッション管理**: 自動ログアウト機能
- **認証が必要なページ**: 適切なアクセス制御

### 攻撃対策
- **ブルートフォース対策**: アカウントロック機能
- **セッション固定対策**: JWT更新メカニズム
- **XSS対策**: 適切なエスケープ処理

## 📁 プロジェクト構造

```
src/app/
├── _components/           # 共通コンポーネント
│   ├── Header.tsx        # ナビゲーションヘッダー
│   ├── Button.tsx        # 再利用可能ボタン
│   └── TextInputField.tsx # 入力フィールド
├── _types/               # TypeScript型定義
│   ├── CommonSchemas.ts  # バリデーション共通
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
└── seed.ts            # 初期データ（bcrypt対応）
```

## 🚀 セットアップと実行

### 必要な環境
- Node.js 18以上
- npm または yarn

### インストール
```bash
git clone https://github.com/TakeshiWada1980/web-sec-playground-1.git
cd web-sec-playground-1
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

http://localhost:3000 でアクセス可能

### テストアカウント
- **管理者**: admin@example.com / password123
- **一般ユーザー**: user@example.com / password123

## 🧪 機能テスト手順

### 1. パスワード変更テスト
1. ログイン後、ヘッダーの「パスワード」をクリック
2. 現在のパスワードを入力
3. 新しいパスワードを入力・確認
4. 「パスワードを変更」をクリック

### 2. アカウントロックテスト
1. ログアウト
2. 間違ったパスワードで5回ログイン試行
3. 「アカウントがロックされています」メッセージ確認
4. 15分後またはデータベースリセットで解除確認

### 3. TOTP二段階認証テスト
1. ログイン後、「2FA」をクリック
2. QRコードをGoogle Authenticatorでスキャン
3. 6桁コードを入力して有効化
4. ログアウト→再ログイン時の2FA要求確認

### 4. セキュリティ質問テスト
1. ログイン後、「質問設定」をクリック
2. 質問を選択し、回答を入力
3. 設定完了後、削除機能も確認

### 5. サインアップ確認テスト
1. ログアウト
2. 「新規登録」をクリック
3. パスワード確認機能の動作確認

## 📊 課題要件との対応

| 要件 | 実装状況 | 詳細 |
|------|----------|------|
| 2つ以上の認証機能実装 | ✅ **5つ実装** | 要件を大幅に上回る |
| bcryptによるパスワードハッシュ | ✅ 完了 | 全ての認証機能で適用 |
| セキュアな実装 | ✅ 完了 | JWT, 入力検証, XSS対策 |
| 日本語対応 | ✅ 完了 | UI・エラーメッセージ |
| Git管理 | ✅ 完了 | 適切なコミット履歴 |

## 🔧 開発時の注意点

### Prismaスキーマ更新時
```bash
npx prisma db push
npx prisma generate
# VS Code再起動推奨
```

### 型エラー発生時
新しいフィールド追加後は開発サーバーの再起動が必要です。

### パッケージ依存関係
- `bcrypt`: パスワードハッシュ化
- `otplib`: TOTP生成・検証
- `qrcode`: QRコード生成
- `zod`: スキーマバリデーション

## 🎯 今後の拡張可能性

1. **パスワードリセット機能**: セキュリティ質問を活用
2. **ログイン履歴**: セキュリティ監査機能
3. **デバイス管理**: 信頼済みデバイス機能
4. **OAuth連携**: Google/GitHub認証
5. **管理者パネル**: ユーザー管理機能

