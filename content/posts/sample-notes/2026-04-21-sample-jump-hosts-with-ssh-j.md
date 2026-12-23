---
title: "Jump hosts with ssh -J"
date: 2026-04-21T16:50:00+08:00
categories: [note]
placeholder: true
---

`ssh -J bastion target` connects to `target` through `bastion` in one step. In `~/.ssh/config`, a `ProxyJump bastion` line does the same automatically.
