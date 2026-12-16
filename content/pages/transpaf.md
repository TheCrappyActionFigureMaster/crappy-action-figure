---
title: transPAF
layout: project
date: 2024-09-09T08:36:53+00:00
updated: 2026-02-24T14:27:53+00:00
---

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-full"><a href="/media/2024/09/teaser-gif.gif"><img width="2520" height="1080" src="/media/2024/09/teaser-gif.gif" alt=""></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>transPAF dynamically changes the points of application and direction of force to render realistic impact force for<br>versatile scenarios.</em></strong></em></summary>
<p class="has-small-font-size"><strong>(Left)</strong> Depicts the user performing a stabbing motion with the sword. The point of application of force (PAF) should be strategically positioned <strong>at the sword’s tip</strong>, while the impact direction should be oriented <strong>towards the user</strong>.</p>
<p class="has-small-font-size"><strong>(Center)</strong> The user is in the act of slashing with the sword. The PAF is located <strong>midway along the blade</strong>. The direction of impact should be <strong>perpendicular to the long axis of the sword</strong>.</p>
<p class="has-small-font-size"><strong>(Right)</strong> The user is wielding a pickaxe. The PAF is directed at a <strong>45-degree angle</strong> and the impact angle should be adjusted <strong>vertically to the arm movement</strong>.</p>
</details>
</div>

<h2 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color has-xx-large-font-size wp-elements-e99f35d1fbc93fa40dc9897d9f80a9b3" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">transPAF</h2>

<p class="has-medium-font-size">Haptic Revolver is a paper I worked on as the second author during my master’s degree in CS, introducing a highly dynamic and omnidirectional impact feedback mechanism that enhances realism and user immersion through precise control over the point and direction of the force application.</p>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-fe383737031b9b8e5d8ceb781fcf32af" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--10);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">1. Introduction</h3>

<p class="has-medium-font-size">At the core of our exploration is the concept that the realism of virtual environments largely depends on the haptic feedback provided by VR devices. </p>

<p class="has-medium-font-size">Consider playing a VR game where you wield various weapons or interact with different tools; the way these objects impact the environment should realistically reflect in the force feedback you feel. This is where our project, transPAF, comes into play. It’s designed to render <strong>omnidirectional impact feedback</strong> with <strong>dynamic Points of Application of Force (PAF)</strong> all around a controller, adjusting not just where but also how you feel the impact as you change the usage of the weapon or tool in the VR scenario.</p>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-66ea7f79dfc3abbbd4103c295cd2c6a8" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">2. Design of transPAF</h3>

<p class="has-medium-font-size">The controller comprises a semicircular track, a linear track, and an impactor—all of which are rotatable. </p>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<div class="wp-block-columns is-layout-flex wp-container-core-columns-is-layout-28f84493 wp-block-columns-is-layout-flex">
<div class="wp-block-column is-vertically-aligned-center is-layout-flow wp-block-column-is-layout-flow">
<figure class="wp-block-image aligncenter size-full is-resized"><a href="/media/2024/09/assemble.gif"><img width="1920" height="1080" src="/media/2024/09/assemble.gif" alt="" style="width:507px;height:auto"></a></figure>
</div>
<div class="wp-block-column is-layout-flow wp-block-column-is-layout-flow">
<figure class="wp-block-image size-full is-resized"><a href="/media/2024/09/PAF-hardware.png"><img width="897" height="982" src="/media/2024/09/PAF-hardware.png" alt="" style="width:500px;height:auto"></a></figure>
</div>
</div>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>The hardware structure of the transPAF.</em></strong></em></summary>
<p class="has-small-font-size">• transPAF utilizes a unique hardware setup consisting of a controller, semicircular track, linear track, and an impactor, all capable of rotational movement.</p>
<p class="has-small-font-size">• This design allows the impactor to move to any position within the 3D space surrounding the controller and to rotate in any direction, fully independent of each other.</p>
</details>
</div>

<p class="has-medium-font-size">This setup allows the impactor to move to any position around the controller, essentially covering a complete sphere of interaction. This full range of movement is crucial for rendering true omnidirectional feedback. </p>

<p class="has-medium-font-size">By also allowing these components to rotate in any direction, we can simulate a realistic impact from any angle, making the VR experience more immersive and expressive. </p>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-full is-resized"><a href="/media/2024/09/PAF-angle.png"><img width="873" height="752" src="/media/2024/09/PAF-angle.png" alt="" style="width:539px;height:auto"></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em> transPAF offers a high degree of freedom in rendering impact position and direction, ensuring comprehensive feedback coverage virtually around the entire sphere of interaction.</em></strong></em></summary>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">• The semicircular track rotates on the theta plane for the azimuthal angle in the spherical coordinate system and the 𝜃 range is from −150◦ to 150◦.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">• The linear track moves on the phi plane for the inclination angle in the spherical coordinate system, and the 𝜙 angle range is from −90◦ to 90◦.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">• To render omnidirectional impact, the impactor should rotate around two axes, which is similar to rotating on theta and phi planes in the spherical coordinate system, and the ranges of the azimuthal (𝜃𝑟 ) angle and the inclination (𝜙𝑟 )angle are −180◦ to 180◦ and −90◦ to 90◦, respectively.</p>
</details>
</div>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-e31b4423e894d0f59549c6f8c603fc91" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">3. Studies</h3>

<p class="has-medium-font-size">To validate our design, we conducted two primary studies: a Just Noticeable Difference (JND) study and a VR experience study.</p>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-full is-resized"><a href="/media/2024/09/PAF-study.png"><img width="873" height="962" src="/media/2024/09/PAF-study.png" alt="" style="width:453px;height:auto"></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>The panoramic view of the VR experience study, including weapons, monsters, and turrets.</em></strong></em></summary>
<p class="has-small-font-size">• Participants use each weapon in a controlled sequence, interacting with monsters that appear one at a time or hitting tennis balls shot from turrets.</p>
<p class="has-small-font-size">• This setup provided a vivid, comprehensive gauge of how dynamic PAF and force direction can significantly enhance realism and immersion in virtual environments. The careful calibration and design of VR interactions based on realistic haptic feedback models were central to achieving this advanced level of user experience.</p>
</details>
</div>

<p class="has-medium-font-size"><strong>Just Noticeable Difference study:</strong> The JND study helped us understand the smallest changes in position and direction of the impact that users can detect, which guided further refinement of transPAF’s responsiveness. </p>

<p class="has-medium-font-size">We set up guidelines derived from the JND study results to suggest crucial design parameters for virtual objects in VR environments, emphasizing the need for differences in PAF and force directions to exceed respective JND thresholds for perceivable contrast. </p>

<p class="has-medium-font-size">This approach aids in minimizing system latency by proposing changes to PAF and force direction <strong>only when exceeding these thresholds</strong>, thus optimizing both performance and user experience.</p>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-large is-resized"><a href="/media/2024/09/jnd.png"><img width="1024" height="560" src="/media/2024/09/jnd-1024x560.png" alt="" style="width:598px;height:auto"></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>The guidelines are </em></strong></em>derived from the Just Noticeable Difference (JND) study result.</summary>
<p class="has-small-font-size">• The guidelines suggest that modifications to PAF’s position and force direction should be sufficiently substantial—beyond the determined JND thresholds—to be noticeable by users, fostering a more immersive and realistic VR experience.</p>
<p class="has-small-font-size">• These guidelines help in minimizing system latency by recommending adjustments to PAF and force direction only when needed, effectively balancing system performance with user sensory experience</p>
</details>
</div>

<p class="has-medium-font-size"><strong>VR experience study:</strong> The subsequent VR experience study demonstrated that dynamic adjustments in PAF and force direction significantly improved the user’s sense of realism in VR environments.</p>

<p class="has-medium-font-size">The JND guidelines were utilized to set up realistic and differentiated interactive scenarios involving various virtual tools and actions, directly influencing the design and operation of transPAF under dynamic conditions.</p>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-large is-resized"><a href="/media/2024/09/PAF-shape.png"><img width="1024" height="383" src="/media/2024/09/PAF-shape-1024x383.png" alt="" style="width:700px;height:auto"></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>In the VR scene, participants engaged with four different tools— a sword, a pickaxe, a hook and dagger, and a tennis racket—to perform various tasks such as attacking monsters and hitting tennis balls.</em></strong></em></summary>
<p class="has-small-font-size"><strong>Sword</strong>: For slashing motions, the sword was programmed in such a way that its interaction with virtual monsters would vary based on which part of the blade struck. The PAF for slashing was assigned three distinct positions along the blade – from the tip to the handle – with corresponding setup parameters of PAF and force direction as (0°, 90°, 150, 0°, 0°), (0°, 90°, 50, 0°, 0°), and (0°, 90°, -50, 0°, 0°). These settings were designed to reflect the dynamic and varied impacts made by different parts of the sword during a slashing motion, providing a highly nuanced and realistic VR interaction</p>
<p class="has-small-font-size"><strong>Pickaxe</strong>: Configured in a ‘T’ shape perfect for mining or combative motions, the pickaxe’s PAF and force direction settings were adjusted to (0°, 30°, 150, 0°, 0°), reflecting its usage for puncturing or digging. This configuration allowed realistic interaction when used against virtual obstacles or enemies.</p>
<p class="has-small-font-size"><strong>Dagger</strong>: Similar to a small sword, typically used with a reverse grip for stabbing, the dagger’s PAF, and force directions were configured to (0°, −90°, 50, 0°, 90°), enabling precise impact at the tip, ideal for close combat scenarios in the VR setup<code>[3]</code>.</p>
<p class="has-small-font-size"><strong>Hook</strong>: Given its curved shape with the tip inward, typical of grappling tools, the hook’s PAF and force direction were set to (−90°, 45°, 150, 0°, −45°). This setup was intended to simulate the pulling or gripping action realistically when used in VR interactions.</p>
<p class="has-small-font-size"><strong>Tennis Racket</strong>: Utilized in sports scenarios within the VR, the racket’s PAF was particularly dynamic, configured differently for forehand and backhand hits at a sweet spot: (0°, 90°, 70, 90°, 0°) and (0°, 90°, 70, −90°, 0°), respectively. This allowed for a realistic simulation of tennis, adjusting the impact based on the shot direction.</p>
</details>
</div>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-79eee86f779842a0910fb98fa72be1ef" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">4. Conclusion</h3>

<p class="has-medium-font-size">This research sets a new direction for VR haptics, moving us closer to highly realistic and dynamic feedback systems. The implications extend beyond gaming, potentially benefiting VR applications in training, education, and remote operations. The journey of transPAF from a concept to a refined VR tool continues, and we are excited about the future advancements that will further bridge the gap between virtual environments and realistic sensory feedback.</p>

<figure class="wp-block-embed is-type-video is-provider-youtube wp-block-embed-youtube wp-embed-aspect-16-9 wp-has-aspect-ratio"><div class="wp-block-embed__wrapper">
<iframe title="Demonstration of transPAF: Rendering Omnidirectional Impact Feedback with Dynamic Point of Applic..." width="500" height="281" src="https://www.youtube.com/embed/TOxXvvBW2EI?feature=oembed" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen=""></iframe>
</div></figure>

<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>transPAF demonstration video.</em></strong></em></summary>
<p class="has-small-font-size">transPAF: Rendering Omnidirectional Impact Feedback with Dynamic Point of Application of Force All Round a Controller</p>
</details>

<p class="has-medium-font-size"><strong>For more detailed insights into our research and findings, feel free to delve into our full paper, which is published in ACM CHI 2023.</strong> </p>

<p class="has-medium-font-size"><em>Full paper: <a href="https://dl.acm.org/doi/abs/10.1145/3544548.3581092">https://dl.acm.org/doi/abs/10.1145/3544548.3581092</a></em></p>
