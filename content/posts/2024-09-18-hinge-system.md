---
title: Hinge
date: 2024-09-18T13:08:11+00:00
updated: 2026-02-24T15:20:42+00:00
categories: [tech]
tags: [tech]
image: "/media/2024/09/hinge-cover.png"
excerpt: "Building an arm suspension in Unity VR with an IMU, a Hinge Joint and quaternions, and the places I got stuck along the way."
---

<h2 class="wp-block-heading has-contrast-color has-text-color has-link-color wp-elements-1f697ee85fc0b6df722d0d59b2b1eb87" style="margin-top:var(--wp--preset--spacing--10);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">Simulating hand arm hinge</h2>

Because of some design decisions on a physical device, I recently had to build an arm suspension system in VR. The idea is to simulate how the real device behaves, so that the numbers we get out of it are closer to the truth. These are my notes on how it went.

## Getting the arm angle

First problem: Oculus hand tracking only tracks the hand, not the arm. It has no idea where your forearm is, so it can't show, for example, a hand bent at a right angle to the arm. I tried full body tracking as well, but I couldn't tell whether Oculus actually tracks the arm or just fakes it with IK, because it was pretty inaccurate…

So I decided to strap on an IMU. In testing I found (and I still don't know why) that if you shake and spin the IMU hard, its orientation drifts on one axis, probably pitch or roll, and the Euler angles I computed from it end up offset.

Luckily, all we really need from the arm is its elevation, the angle between the arm and the ground. Pitch and roll can come from the hand. So it's enough to take a single angle from the IMU, one of the two that don't drift, and use it as the arm's elevation.

That raised another issue. The final rotation has to combine this with the hand's other two angles: rotation A and rotation B both come from the hand data, but the elevation must not be affected by them, and the hand's rotation can't simply be stacked on top of the IMU's elevation. This was the first place I got stuck. In the end I got it working by fusing the quaternions from both sources. I'm not sure it's a good approach (I suspect it isn't, and it may run into gimbal lock).

## Building the suspension with a Hinge Joint

Next, I used Unity's physics to build the suspension itself, using a Hinge Joint.

A hinge works like a suspension point: you set a pivot and a rotation range, a bit like a seesaw. My setup puts the pivot slightly above the bottom end. When the hinge rotates counterclockwise, and the arm attached below it is locked so it can only move forward and back, the hinge pulls the arm down, which gives exactly the effect we want.

One detail here: you can't lock the arm with the Constraints in the Inspector, because those lock the world position. This one had me stuck for quite a while. Every so often the hinge system would break when it rotated, and I couldn't work out why. In the end I hard-coded the local position in a script, and that fixed it quickly.

## Driving the proxy: use directions, not angles

Now, whenever the proxy's angle changes, the hinge rotates on its own and drags the arm along with it. All that's left is to read the angle of the collider's surface and hand it to the proxy.

There's a lot of angle handling in this part, so one rule above all: never set rotations with raw angle values. Always work with directions, which in Unity means quaternions. `Quaternion.LookRotation` and `Quaternion.AngleAxis` are your friends. Let Unity work out the rotation for you, and you skip a whole pile of weird corner cases and angle bugs that are miserable to debug.

## Shortest distance to a plane

Next, so the proxy can scale its angle according to distance, we need the shortest distance to a surface. `Vector3.Distance` on its own measures from the object's center, which isn't what we want. Instead, we create a plane through the object's center and use `Plane.ClosestPointOnPlane`.

Note that in Unity, a `Plane` created with `new Plane(...)` is an abstract, mathematical plane that extends infinitely. It is not the flat face of a 3D object. It's handy for computing distances and for checking whether a point is in front of or behind it. Once you have the closest point, the shortest distance is trivial.

## Scaling the angle with Slerp

With the distance in hand, we can cut the angle down in proportion to it. This is where `Quaternion.Slerp` comes in. A lot of people use it to smooth out an object's rotation over time, but what it really does is interpolate between two rotations: give it a start rotation, an end rotation and a ratio, and it returns the rotation at that ratio.

Here I hit another problem: Slerp always takes the shorter way around. If you want to go from 0° to 270° clockwise, it will go from 0° to -90° counterclockwise instead. Getting the Slerp logic right so that my proxy stopped rotating the wrong way took me a while too.
