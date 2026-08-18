# Auto CN Dictionary

选中文字后自动判断语种，打开对应词典查词。

## 判断规则

- 含假名或汉字 → [Jisho](https://jisho.org/)（日英词典）
- 像法文的拉丁文 → [Frdic](https://www.frdic.com/)（法汉词典）
- 其余 → [网易有道](https://dict.youdao.com/)（英汉词典）

法文识别靠重音符号、常用虚词、撇号形式和词尾模式；英文与法文之间是启发式判断，短词可能不准。

## 安装

```sh
open "dict-fr-ja-en/AutoCNDictionary.popclipext"
```

或双击 `AutoCNDictionary.popclipext` 目录。

## 打包分享

```sh
ditto -c -k --sequesterRsrc --keepParent \
  "AutoCNDictionary.popclipext" \
  "AutoCNDictionary.zip"
```

## 注意

中文和日文共用汉字，因此含汉字的选中内容会优先走 Jisho 日文词典。