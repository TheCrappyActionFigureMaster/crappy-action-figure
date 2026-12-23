---
title: "linux - Which process uses a port"
date: 2025-09-11T14:30:00+08:00
categories: [note]
placeholder: true
---

`ss -tlnp` lists listening TCP sockets and the process that owns each one; showing other users' processes needs root. `lsof -i :8080` shows what is using port 8080.
