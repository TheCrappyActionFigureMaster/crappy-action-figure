---
title: "linux - Pushing a rewritten branch"
date: 2026-04-03T09:50:00+08:00
categories: [note]
placeholder: true
---

`git push --force-with-lease` overwrites the remote branch only if it still matches what you last fetched. It is a safer choice than `--force`.
