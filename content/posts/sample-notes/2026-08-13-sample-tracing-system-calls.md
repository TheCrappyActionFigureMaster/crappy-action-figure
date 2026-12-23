---
title: "linux - Tracing system calls"
date: 2026-08-13T09:00:00+08:00
categories: [note]
placeholder: true
---

`strace -f cmd` prints every system call a program makes, including those of its child processes. `strace -e trace=openat cmd` shows which files it tries to open.
