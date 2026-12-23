---
title: "gd - Vision cones"
date: 2024-09-14T15:00:00+08:00
categories: [note]
placeholder: true
---

To check if an enemy sees the player, compare the dot product of its forward and the direction to the player against the cosine of half the view angle, then raycast for walls.
