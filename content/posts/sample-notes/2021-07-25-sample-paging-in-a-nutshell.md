---
title: "cs - Paging in a nutshell"
date: 2021-07-25T18:00:00+08:00
categories: [note]
placeholder: true
---

Virtual memory splits a program's address space into fixed-size pages and physical memory into frames of the same size. A page table maps pages to frames, so a process sees one contiguous space even when its frames are scattered.
