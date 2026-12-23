---
title: "Tracing system calls"
date: 2026-11-22T08:30:00+08:00
categories: [note]
placeholder: true
---

`strace -f cmd` prints every system call a program makes, including those of its child processes. `strace -e trace=openat cmd` shows which files it tries to open.
