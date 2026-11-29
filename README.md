# いまぽんへ画面共有

Google Meetで会話しながら、Windowsのクイック アシストで生徒の画面を見たり、丸や矢印で注釈を入れたりするための接続ガイドです。

[リンクを作るページ](https://simamura8.github.io/quick-assist/)

## 使い方

### いまぽん

1. リンクを作るページの「アプリを開く」からクイック アシストを起動します。
2. 「他のユーザーを助ける」を選び、必要に応じてMicrosoftアカウントでサインインします。
3. 発行されたコードを入力し、「接続リンクを作成・コピー」を押します。
4. Google Meetのチャットで対象の生徒にリンクを渡します。チャットが参加者全員に見える場合は、個別に伝えられる手段で渡してください。
5. 生徒が共有を許可したら、クイック アシストの注釈ツールを使います。音声はMeetを使います。

### 生徒

1. WindowsのPCでいまぽんからのリンクを開き、「画面共有」を押します。
2. ブラウザーに確認が出たら「開く」を押します。
3. クイック アシストのコード欄に `Ctrl + V` で貼りつけ、「送信」を押します。
4. いまぽんだと確認してから「許可」を押します。

生徒用ページで「画面共有」を押すと、コードの貼りつけ位置を示すポップアップが開きます。「いまぽんからのコード」をクリックすると、コードだけをコピーできます。下の練習欄には、コピーした文字を何度でも貼りつけられます。練習欄の内容はサイトから送信・保存されません。

アプリが開かないときは `Ctrl + Windows + Q` を押します。アプリが見つからない場合は、ページの案内からMicrosoft Storeを開けます。貼りつけられないときは「開けない・貼りつけられないとき」を開くか、表示されたコードをアプリに直接入力できます。

コードの有効期限が切れたら、いまぽんが新しいコードとリンクを作ります。すでに生徒がクイック アシストの操作に慣れている場合は、Meetでコードを伝え、ショートカットでアプリを開く方法でも接続できます。

## 技術仕様と調査結果

| 項目 | 実装・確認内容 |
| --- | --- |
| 構成 | HTML・CSS・JavaScriptの静的サイトです。ビルドやバックエンドの準備は不要です。 |
| コードの形式 | 半角英数字6文字です。リンクを作るページの入力では前後の空白を取り除き、全角英数字を半角に、小文字を大文字に統一します。先頭の `0` は保持します。コードの有効性はクイック アシストが判定します。 |
| コードの受け渡し | `student.html#code=ABC123` のフラグメントをブラウザー内で読み取ります。通常のHTTPリクエストにはフラグメントが含まれません。アプリはコードや個人情報を保存せず、解析サービスも使いません。共有先のチャットやブラウザー履歴にリンクが残る場合があります。 |
| アプリの起動 | インストール済みパッケージ `2.0.61.0` のマニフェストに `ms-quick-assist` が登録され、Windows 11で `ms-quick-assist://` による起動を確認しました。対応アプリとブラウザーによる外部アプリの起動許可が必要です。 |
| Microsoft公式のボタン | 英語版の公式ヘルプから取得したHTMLでは、起動ボタンの `href` は空でした。インストールボタンは `ms-windows-store:` で製品ID `9p7bp5vnwkx5` を開きます。このサイトからは同じ製品のHTTPS版ストアページに案内します。 |
| コピーと起動 | 生徒のクリックでClipboard APIへの書き込みを開始し、同じクリックで `ms-quick-assist://` のリンクを開きます。Clipboard APIにはHTTPSまたはローカルホストなどの安全なコンテキストが必要です。コピーできない場合は手動入力やコピーが使えます。 |
| コードの自動入力 | Microsoftの公開資料では、コードをURIで渡す方法を確認できませんでした。生徒がアプリ内で貼りつけ、送信し、共有を許可します。 |

このサイトはアプリのインストール状況や起動結果を検出しません。ブラウザーや端末の管理ポリシーで外部アプリ起動が制限される場合は、Windowsのショートカットかスタートメニューから開いてください。クイック アシストでは、画面共有と注釈の機能を使います。

## テスト

| 項目 | 確認結果 |
| --- | --- |
| Windows 11 ProのChrome・Edge | 接続リンクの生成、コードの受け渡し、URLとコードのクリップボードコピー、空欄・不正値・不正リンクの表示、コピー拒否時の手動選択を確認しました。 |
| クイック アシストの起動 | Windowsが `ms-quick-assist://` を受け取ると、インストール済みアプリが起動することを確認しました。 |
| アプリが開かない場合 | ショートカットと公式ストアの案内が表示され、ストアのWebページにアクセスできることを確認しました。未インストールのWindows端末での動作は未検証です。 |
| 接続と注釈 | 2台間の実接続、Minecraftの両画面モードでの注釈表示、Google Meetとの同時利用は未検証です。 |

事前確認では、いまぽんと生徒のWindows PCを用意し、新しいコードを使います。Meetで通話した状態で、生徒がクイック アシストで画面を共有し、いまぽんの注釈がMinecraftのウィンドウモードとフルスクリーンモードでそれぞれ見えるか確認してください。

## GitHub Pages

公開元は `main` ブランチのルートです。公開先を変更しても、接続リンクはそのサイトのパスを基準に生成します。

## 参照資料

- [クイック アシストの利用手順（Microsoft Support）](https://support.microsoft.com/ja-jp/windows/apps/solve-pc-problems-remotely-using-quick-assist)
- [起動ボタンのHTML確認に使用した英語版（Microsoft Support）](https://support.microsoft.com/en-us/windows/apps/solve-pc-problems-remotely-using-quick-assist)
- [クイック アシストの6文字コード（Microsoft Windows）](https://www.microsoft.com/en-us/windows/tips/quick-assist)
- [クイック アシストの仕様とネットワーク要件（Microsoft Learn）](https://learn.microsoft.com/ja-jp/windows/client-management/client-tools/quick-assist)
- [外部アプリ起動の確認に関するEdgeポリシー（Microsoft Learn）](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/autolaunchprotocolsfromorigins)
- [Chromeが使用する外部プロトコルの処理（Chromium）](https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/external_protocol/external_protocol_handler.cc)
- [Clipboard APIの仕様（W3C）](https://w3c.github.io/clipboard-apis/)
- [GitHub Pagesの公開元の設定（GitHub Docs）](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
