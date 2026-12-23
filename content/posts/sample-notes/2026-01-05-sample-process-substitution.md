---
title: "Process substitution"
date: 2026-01-05T18:00:00+08:00
categories: [note]
placeholder: true
---

`diff <(sort a.txt) <(sort b.txt)` compares two sorted outputs without temporary files. In bash and zsh, `<(...)` makes a command's output look like a file name.
