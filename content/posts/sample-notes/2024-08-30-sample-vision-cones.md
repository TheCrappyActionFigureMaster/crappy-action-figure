---
title: "Vision cones"
date: 2024-08-30T17:00:00+08:00
categories: [note]
placeholder: true
---

To check if an enemy sees the player, compare the dot product of its forward and the direction to the player against the cosine of half the view angle, then raycast for walls.
