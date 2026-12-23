---
title: "Kill processes by name"
date: 2024-03-06T19:30:00+08:00
categories: [note]
placeholder: true
---

`pkill firefox` signals every process whose name matches. `pgrep -a firefox` lists the matching PIDs with their command lines, so you can check first.
