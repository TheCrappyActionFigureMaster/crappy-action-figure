---
title: "linux - Process substitution"
date: 2025-09-15T20:40:00+08:00
categories: [note]
placeholder: true
---

`diff <(sort a.txt) <(sort b.txt)` compares two sorted outputs without temporary files. In bash and zsh, `<(...)` makes a command's output look like a file name.
