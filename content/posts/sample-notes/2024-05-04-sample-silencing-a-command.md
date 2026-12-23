---
title: "linux - Silencing a command"
date: 2024-05-04T16:30:00+08:00
categories: [note]
placeholder: true
---

`cmd > /dev/null 2>&1` discards both normal output and errors. The order matters: `2>&1` points stderr at wherever stdout goes at that moment.
