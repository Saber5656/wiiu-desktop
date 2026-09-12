# MVP設計 · Wii U本体経由のPCデスクトップ・シンクライアント

## 1. 問題と成功の定義

既存のMoonlight-WiiUを利用する前提で、設定作成・タッチ座標確認・測定記録を再現可能にする。ストリーミングエンジンを作り直すプロジェクトではない。

**ハードウェアMVP:** PCの実デスクトップをGamePadへ表示し、実タッチで対象アプリの指定箇所を選べる。

**クラウド段階:** 設定生成サーバー／Web UI、moonlight.conf出力、正規化ポインター変換、HTTP往復時間の統計、明示IPへのTCP到達性チェック。

この二つを別の到達段階として管理する。シミュレーター、偽HTTPサーバー、合成画像での成功を実機の成功として報告しない。

## 2. アーキテクチャ

```text
PCブラウザ → 本ツール → moonlight.conf
PC / Sunshine → LAN → Wii U / Moonlight-WiiU → 実GamePad
実タッチ → Moonlight-WiiU → Sunshine → PC入力
```

## 3. 主な実装単位

`src/model.mjs`: 設定・座標・統計。`src/server.mjs`: API。`tools/check_host.py`: 読み取り型の疎通チェック。

## 4. データ／API境界

GET/POST /api/profile: host/app/width/height/fps/bitrate/mouse_mode。POST /api/pointer: x,y∈[0,1]を1920×1080座標へ。POST /api/summary: RTT標本の中央値・p95。GET /api/ping: HTTP疎通。

スキーマの詳細は実コードとテストを最終的な契約とし、変更時には両方を更新する。外部SDKのcommitとヘッダーが異なる場合は推測で置換せず、取得版を記録して互換性を検証する。

## 5. MVPで含めないこと

- Moonlight/Sunshine本体の同梱・インストール・ペアリング
- 映像コーデック、PCへの実マウス注入、GamePad実タッチの検証

## 6. リスクと失敗の扱い

Sunshineが画面と入力を公開する。PCの全画面共有には私的情報が含まれうる。信頼できるLANに限定し、ファイアウォールの全面無効化やWAN公開はしない。既存OSSを導入しただけの成果と独自実装を区別する。

失敗を一般化しない。SDKコンパイル失敗／実機環境不備／アプリの欠陥／端末非対応／未実施を分けて記録する。ログやテストを削除してPASSにしない。秘密情報をマスクした再現手順を残す。

## 7. 拡張はMVP後

接続条件と性能の自動レポート化。新規性はこの案では低めで、02/05/06の実機確認基盤として使う。
