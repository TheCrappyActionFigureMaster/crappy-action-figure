---
title: "cs - The TLB speeds up translation"
date: 2022-06-24T09:00:00+08:00
categories: [note]
placeholder: true
---

Looking up the page table on every memory access would be slow, so CPUs keep recent translations in a small cache called the translation lookaside buffer. A TLB hit skips the page table walk entirely.
