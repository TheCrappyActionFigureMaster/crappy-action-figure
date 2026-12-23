---
title: "linux - Copying with rsync"
date: 2024-09-22T22:00:00+08:00
categories: [note]
placeholder: true
---

`rsync -av src/ dest/` copies only what has changed and keeps permissions and timestamps. The trailing slash on `src/` copies its contents rather than the directory itself.
