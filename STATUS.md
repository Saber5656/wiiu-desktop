# 出荷時の状態 · Wii U本体経由のPCデスクトップ・シンクライアント

基準日: 2026-09-12。実機完成率のような根拠のない割合は使わない。

## 実装したもの

- Moonlight設定の入力検証とテキスト生成
- ブラウザ上の座標変換と20回のHTTP往復測定
- TCP到達性チェック用CLI（対象ホストでは未実行）

## 未実装または未検証

- Moonlight/Sunshine本体の同梱・インストール・ペアリング
- 映像コーデック、PCへの実マウス注入、GamePad実タッチの検証

## 検証した環境

Linux / Node v22.16.0 / Python 3.13.5。ホストCがあるものはGCC/Clang、WASMはclangのwasm32を使用。ランタイム第三者パッケージは取得していない。devkitPro SDK、Wii U、GamePad、XD-Y4800、Text Loader、実LLMモデルはこの環境にはない。

Node/Python/ホストCの結果は`verification/`のログを参照。完全な集計は一括パッケージの`VERIFICATION.md`。各個別ZIPはテストを単独実行できる。

ブラウザE2Eは成功を確認していない。プロジェクト01〜04で実ブラウザを起動して試したが、ページ遷移が`net::ERR_BLOCKED_BY_ADMINISTRATOR`で拒否された。05/06/08では同じ制約があるためブラウザE2Eを繰り返さなかった。管理設定を迂回していない。したがってUI操作・WebRTC映像・モバイル動作を検証済みとは呼ばない。

## 続きの記録

Codexは出荷時ログを残したまま、ローカルの実行結果を`LOCAL_RESULTS.md`と`verification/local-*`へ追加する。失敗は原因別に記録し、未検証部分をチェックリストのチェックだけで完成にしない。

## 最終出荷テストの集計

| 層 | 件数 | 結果 |
|---|---:|---|
| node | 10 | PASS |

`verification/cloud-summary.json`と各ログに記録。Cのassert数をNode/Pythonのテスト件数へ足していない。


## ローカル確認の追記（2026-09-12）

番号を外した独立リポジトリへ取り込み、既存のローカルテストを実行して合格。出荷時記録は維持した。詳細は[LOCAL_RESULTS.md](LOCAL_RESULTS.md)と[機械可読な結果](verification/local-summary.json)。ブラウザE2E・実機はNOT_RUN。

## ローカル確認の追記（2026-09-13）

上流`GaryOderNichts/moonlight-wiiu`（commit `760e776193f942b7d407028a8389a4f30a9331f2`）の`moonlight.conf`サンプルと`src/config.c`の`config_file_parse()`を取得・照合し、本ツールが生成する設定のIPキー名が`host`（上流パーサー未対応・黙って無視される）だった不一致をTDDで発見・修正し`address`へ変更した。他キー（`app`/`width`/`height`/`fps`/`bitrate`/`mouse_mode`）は上流の`long_options[]`と一致を確認済み。`npm test`は11件中11件PASS（既存10件＋回帰防止テスト1件）。詳細は[LOCAL_RESULTS.md](LOCAL_RESULTS.md)。Sunshine導入・実機ペアリング・実タッチ検証は引き続きNOT_RUN（対象ハード未接続、かつ本作業ではSunshineのインストール/ペアリングを対象外とした）。


## 今回の最終到達点（2026-09-13）

Node 11件PASS。今回はPCの自動検証・資料照合まで。Wii U/GamePad/XD-Y4800を使った実機動作はNOT_RUN。詳細と最終ログはLOCAL_RESULTS.md。
