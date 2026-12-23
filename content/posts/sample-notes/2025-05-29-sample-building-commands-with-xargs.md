---
title: "linux - Building commands with xargs"
date: 2025-05-29T09:10:00+08:00
categories: [note]
placeholder: true
---

`xargs` turns lines of input into arguments for another command. In `find . -name '*.tmp' -print0 | xargs -0 rm`, null separators keep odd file names safe.
