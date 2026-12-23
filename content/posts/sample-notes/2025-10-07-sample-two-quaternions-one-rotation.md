---
title: "cg - Two quaternions, one rotation"
date: 2025-10-07T15:30:00+08:00
categories: [note]
placeholder: true
---

A quaternion `q` and its negative `-q` represent the same rotation. Before interpolating, check their dot product; if it is negative, flip one so the blend takes the short way around.
