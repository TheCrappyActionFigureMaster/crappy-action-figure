---
title: "linux - Mounting remote folders over SSH"
date: 2025-12-07T15:20:00+08:00
categories: [note]
placeholder: true
---

`sshfs user@host:/path ~/mnt` mounts a remote directory so it behaves like a local one. `fusermount -u ~/mnt` unmounts it again.
