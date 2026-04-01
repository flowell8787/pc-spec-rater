# PCスペック診断

あなたのPCスペックをユーモアたっぷりに評価するWebアプリです。

## 概要

ボタン一つで CPU・GPU・メモリ・ストレージ・ディスプレイを自動取得し、放射状のカードUIで評価結果を表示します。各パーツに星評価とコメントが付き、総合ランクも確認できます。

![スクリーンショット例](https://via.placeholder.com/800x450?text=PC+Spec+Rater)

## 機能

- PCスペックの自動取得（サーバーサイドで `systeminformation` を使用）
- CPU / GPU / メモリ / ストレージ / ディスプレイの5項目を評価
- 星評価（★1〜5）＋ユーモアのあるコメント
- 総合ランク＆スコアバーの表示
- カードをクリックして詳細コメントを展開

## 必要環境

- Node.js 18 以上
- npm

## セットアップ

```bash
git clone https://github.com/flowell8787/pc-spec-rater.git
cd pc-spec-rater
npm install
npm start
```

ブラウザで http://localhost:3333 を開いてください。

## 開発モード（ファイル変更時に自動再起動）

```bash
npm run dev
```

## 技術スタック

| 項目 | 内容 |
|------|------|
| サーバー | Node.js + Express |
| スペック取得 | systeminformation |
| フロントエンド | Vanilla JS / HTML / CSS |

## ライセンス

MIT
