# Auto CN Dictionary

A one-button PopClip extension that detects Japanese, English, or French text and opens the appropriate dictionary result.

## Detection rules

- Japanese kana or kanji -> Jisho
- French-looking Latin text -> Frdic
- Everything else -> Youdao English-Chinese

## Install

This extension does not require compilation. The `AutoCNDictionary.popclipext` directory is the installable PopClip extension.

### Finder

1. Double-click `AutoCNDictionary.popclipext` in Finder.
2. Confirm the installation when prompted by PopClip.
3. If an older version is already installed, allow PopClip to replace it or remove the old version first.

### Terminal

Run this command from the directory containing `AutoCNDictionary.popclipext`:

```sh
open "AutoCNDictionary.popclipext"
```

## Package for sharing

Run these commands from the `dict-fr-ja-en` directory:

```sh
ditto -c -k --sequesterRsrc --keepParent \
  "AutoCNDictionary.popclipext" \
  "AutoCNDictionary.zip"
```

The generated `AutoCNDictionary.zip` can be shared directly. Recipients should unzip it and double-click `AutoCNDictionary.popclipext` to install it.

## Notes

- Kana and kanji are prioritized to Jisho. Because Chinese and Japanese share Han characters, any selection containing kanji/Han characters is treated as Japanese.
- French detection now uses accents, common function words, apostrophe forms, and word endings.
- English and French are still heuristic-based, so some short Latin words may go to the wrong dictionary.
