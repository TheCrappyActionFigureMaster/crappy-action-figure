---
title: "SSH port forwarding"
date: 2026-04-14T16:10:00+08:00
categories: [note]
placeholder: true
---

`ssh -L 8080:localhost:80 server` makes port 80 on the server reachable at `localhost:8080` on your machine. It is handy for services that are not exposed publicly.
