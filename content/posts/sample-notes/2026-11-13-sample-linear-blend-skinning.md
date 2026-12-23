---
title: "Linear blend skinning"
date: 2026-11-13T16:10:00+08:00
categories: [note]
placeholder: true
---

Each vertex is bound to a few bones with weights that add up to 1. Its skinned position is the weighted sum of where each bone's matrix, combined with the inverse bind matrix, would move it.
