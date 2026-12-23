---
title: "cg - Divergent branches on the GPU"
date: 2026-10-21T12:10:00+08:00
categories: [note]
placeholder: true
---

GPU threads run in groups of 32 or 64 that execute the same instruction together. If threads in a group take different branches, both paths run one after the other, so branchy code can be slow.
