---
title: "linux - Searching inside files"
date: 2023-06-12T18:10:00+08:00
categories: [note]
placeholder: true
---

`grep -rn 'TODO' .` searches every file under the current directory and prints matching lines with line numbers. Adding `-i` makes the match case-insensitive.
