---
title: "Object pooling"
date: 2024-08-05T10:20:00+08:00
categories: [note]
placeholder: true
---

Creating and destroying bullets constantly causes garbage collection spikes. Keep disabled objects in a pool and reuse them; Unity 2021 and later ships `UnityEngine.Pool.ObjectPool<T>`.
