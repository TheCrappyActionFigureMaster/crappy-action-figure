---
title: "cs - System calls cross into the kernel"
date: 2020-07-27T16:20:00+08:00
categories: [note]
placeholder: true
---

User programs run in user mode and cannot touch hardware directly. A system call, such as `read` or `fork`, traps into kernel mode, where the OS does the privileged work and then returns.
