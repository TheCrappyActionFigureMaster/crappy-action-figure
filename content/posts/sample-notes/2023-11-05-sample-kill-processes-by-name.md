---
title: "linux - Kill processes by name"
date: 2023-11-05T23:50:00+08:00
categories: [note]
placeholder: true
---

`pkill firefox` signals every process whose name matches. `pgrep -a firefox` lists the matching PIDs with their command lines, so you can check first.
