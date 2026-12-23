---
title: "Silencing a command"
date: 2024-06-07T09:40:00+08:00
categories: [note]
placeholder: true
---

`cmd > /dev/null 2>&1` discards both normal output and errors. The order matters: `2>&1` points stderr at wherever stdout goes at that moment.
