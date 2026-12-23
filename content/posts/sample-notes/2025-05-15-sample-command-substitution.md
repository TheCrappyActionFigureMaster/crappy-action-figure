---
title: "linux - Command substitution"
date: 2025-05-15T11:00:00+08:00
categories: [note]
placeholder: true
---

`$(...)` runs a command and inserts its output, as in `echo "Today is $(date +%A)"`. It nests more cleanly than the older backtick form.
