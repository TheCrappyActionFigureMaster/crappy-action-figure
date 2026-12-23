---
title: "linux - Finding a bug with bisect"
date: 2026-03-26T13:40:00+08:00
categories: [note]
placeholder: true
---

After `git bisect start`, mark one commit `bad` and an older one `good`, and git binary-searches the commits between. Test each one it checks out; `git bisect reset` ends the search.
