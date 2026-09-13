# ローカル検証記録

まだローカルCodex/実機では実行していない。ACCEPTANCE.mdの書式で追記する。


## 2026-09-12：ローカル取り込み・名称整理

元ZIPは `01-wiiu-desktop.zip`。全30ファイルのSHA-256を展開後および初回コミット内で照合。元の内容は `6924e794b8d06d2d3f1a616970ff05518464bd14` に保存した。

フォルダ、README見出し、AGENTS見出し、Nodeパッケージ名から整理用の番号を外した。製品の意味を変えるブランド名は追加していない。

環境：macOS 26.6.2 / arm64 / Node v26.0.0 / Python 3.14.5 / Apple clang 21.0.0。

| 確認 | 結果 | 証跡 |
|---|---|---|
| node | PASS：10件 | [ログ](verification/local-baseline-node.txt) |
| ブラウザ確認CLIの起動 | `--help` PASS | [ログ](verification/local-browser-cli-help.txt) |

名称変更により旧フォルダ名の一覧検索がValueErrorになることを実行で確認。新しい一覧へ更新し、Playwrightのimportを引数処理後へ移動して、依存未導入でも`--help`を確認できるようにした。実行前の失敗と修正後の成功を比較済み。ブラウザ本体のテストは別であり、Python Playwright未導入のためNOT_RUN。

実機テストに向けて：Wii U・GamePad・TV、既存homebrew起動方式、Sunshine/Moonlight、同一LANの実環境を確認してから映像と実タッチを検証する。

### レビューと記録

主担当の自己レビューを実施。取り込み範囲、元ファイルの保持、名称・lockfile整合、テスト範囲、個人パス・秘密値を確認した。命名の文書・メタデータ変更は新しい製品動作を追加しないため、TDDの対象外。ブラウザ確認CLIは実際の起動失敗を再現して修正後に再確認した。製品ソース・既存テストのバイト列は変更していないため、今回のベースライン結果を再利用した。

詳細の共有コンテキストは `$AGENTS_VAULT_ROOT/03-Contexts/2026-09-12-device-product-chat/README.md`。環境固有のVault実パスはGitへ記録しない。

## 2026-09-13：moonlight.conf キー名を上流と照合・修正

環境：macOS 26.6.2 / arm64 / Node v26.0.0。

上流`GaryOderNichts/moonlight-wiiu`の`master`を取得し、commit `760e776193f942b7d407028a8389a4f30a9331f2`（2026-02-14T23:22:38Z）を固定。取得ファイルは`moonlight.conf`（サンプル設定・コメント付き既定値の一覧）と`src/config.c`（`config_file_parse()`の実装）。取得はこのMacからのHTTP GET（`raw.githubusercontent.com`・GitHub REST API）で、cloneやビルドはしていない。

`src/config.c`の`config_file_parse()`は行ごとに`sscanf(line,"%ms = %m[^\n]",&key,&value)`で`key = value`を読み取り、`key`が`"address"`または`"sops"`なら専用処理、それ以外は`long_options[]`の`name`と完全一致した場合のみ`parse_argument()`へ渡す。一致しないキーは黙って無視される。

**不一致を発見:** 本ツールの`config()`はプロファイルのキー名をそのまま出力しており、IPアドレスを`host = 192.168.1.10`として書き出していた。しかし`long_options[]`に`"host"`という名前のオプションは存在せず、`"address"`専用分岐にも一致しないため、上流パーサーはこの行を読み捨てる。結果としてWii U側は常にaddress未設定（NULL）のまま起動し、接続先PCを指定できない実害あるバグだった。他のキー（`app`/`width`/`height`/`fps`/`bitrate`/`mouse_mode`）は`long_options[]`または`__WIIU__`分岐の名前と一致しており問題なし。`mouse_mode`の値`absolute`/`relative`も上流の`MOUSE_MODE_ABSOLUTE`/`MOUSE_MODE_RELATIVE`分岐と一致。

**TDD:** `tests/model.test.mjs`に、生成した設定が`address = <host値>`を含み`host =`行を含まないことを検証する失敗テストを追加（commit SHAをテスト名と本文に明記）。修正前に実行して意図通り失敗することを確認。`src/model.mjs`の`config()`にキー名変換テーブル（`host`→`address`）を追加し、`npm test`で11件PASS（修正前基準の10件＋追加1件）を確認。差分は`src/model.mjs`・`tests/model.test.mjs`・`upstreams.json`（commit/取得日/取得ファイルを記録）。

**未解決点:** 上流の`mouse_mode`既定値は`relative`（本ツールの既定`absolute`とは異なるアプリ側の設計選択で、設定は常に明示出力するため実害なし）。本体のビルド・実機Wii Uへの配置・Sunshineとのペアリングは引き続きNOT_RUN（対象ハード未接続のため）。


### 最終検証・レビュー（2026-09-13）

Node 11件PASS。主担当のホストはmacOS 26.6.2 / arm64、Node v26.0.0、Python 3.14.5。過去の出荷環境の記載は履歴として維持。

主担当が差分・既存仕様・検証範囲・個人パス/秘密値を自己レビューした。Claudeの独立レビューは原報告と採否をVaultへ保存。初回3分担のレビューは出力形式不備によりreview_incompleteであり、自動承認取得済みとは扱わない。文書・検証証跡のみの変更は製品の実行動作を変えないためTDD対象外とし、参照・差分の整合を確認した。
