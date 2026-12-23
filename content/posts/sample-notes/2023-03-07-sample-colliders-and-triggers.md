---
title: "Colliders and triggers"
date: 2023-03-07T16:00:00+08:00
categories: [note]
placeholder: true
---

A collider marked *Is Trigger* blocks nothing and only reports overlaps through `OnTriggerEnter` and friends. For any collision or trigger message, at least one of the two objects needs a Rigidbody.
