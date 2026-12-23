---
title: "gd - Colliders and triggers"
date: 2022-11-08T10:00:00+08:00
categories: [note]
placeholder: true
---

A collider marked *Is Trigger* blocks nothing and only reports overlaps through `OnTriggerEnter` and friends. For any collision or trigger message, at least one of the two objects needs a Rigidbody.
