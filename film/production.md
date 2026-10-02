# GeoV2V — Change the view. Keep the dynamics.

An 89-second, silent research film rendered at 1920 × 1080 and 30 fps. The [player](./) provides chapters and English/Chinese subtitles. The [MP4](../assets/video/geov2v-explainer.mp4) is the same film used on the project page, where it occupies the opening section.

## A continuous visual explanation

The source and generated-video panels persist across the film. Their positions and sizes change as the explanation moves from a paired result through image formation, full-video context, measured geometry, training-data capture, the model and the final dynamic evidence. During the different paper and CARLA examples, the Waymo result remains visibly parked as a reference. The 4 m projection becomes the LiDAR input in the network diagram. Shared elements are not replaced at chapter boundaries.

The design uses explicit layouts for travelling objects, staggered unfolding and folding, restrained attention cues and a common cyan-source / violet-output vocabulary. The measured scene and three projection streams are rendered separately and composed as persistent viewports. The final source/output panels grow out of the model's input and decoder positions.

[Chapter timing](storyboard.json) and a [proposed narration](narration.md) accompany the film. The released MP4 has no voice or soundtrack.

## Why carry the recorded video?

The motivation sequence follows the paper's original image-formation figure: scene geometry, illumination and the optical medium jointly determine captured appearance. Moving or deforming objects, changing emissive lights, atmospheric effects and lens droplets make explicit time-dependent modelling difficult. Original image patches move into this conceptual diagram, which connects to a recorded rain example and then to the complete-video conditioning explanation.

The animated rays and separated layers are an explanatory illustration, not a physical renderer or a claim that explicit modelling is impossible. The original figure remains available on the project page. Preserving observed temporal appearance is the qualitative motivation; the video VAE still compresses the supplied clip.

## Where the training pairs come from

Para4D uses CARLA scenes with randomized environments and dynamic traffic. Seven lateral camera positions (−4, −2, −1, 0, +1, +2 and +4 m), each with five viewing directions, record the same changing world on a synchronized clock. The film uses original supplementary capture footage and animates a source/target pair detaching from this camera array.

The captured source video, target-view geometry and camera poses condition the model. A different captured view supplies the ground-truth target for training supervision; it is drawn outside the model's conditioning path. The paired example comes from the same synchronized CARLA row. After the explicitly labelled scene/rig setup, the recorded capture advances at its native 30 fps. The two selected views then settle into their original cells as the complete three-scene, seven-offset video montage opens around them. Each row is a different scene; the seven lateral views within a row share its capture clock. The paper reports approximately 5,000 synthetic pairs of 81 frames at 480 × 832 pixels and zero-shot transfer to the real-world benchmarks. The capture diagram is conceptual, and the original supplementary footage has limited native resolution.

## What is measured

The main source recording is matched to Waymo segment `1191788760630624072_3880_000_3900_000`. Its 81 displayed samples match raw frames 0, 2, …, 160 and span 16.000047 seconds. The source and original generated outputs are retimed to 5 fps, then shown on a shared 30 fps presentation clock. The film's opening comparison plays at 1.5×, and carries its accumulated time offset forward when normal playback resumes. Measured geometry tracks use that same capture index. The interactive website comparison also uses synchronized 1.5× replay, including when changing lateral offsets. The on-screen clock explicitly labels replay. No optical-flow interpolation or synthetic intermediate scene frames are used.

Raw LiDAR decoding uses CPU float64 transforms and an anchored local origin before float32 export. Returns remain actual discrete measurements; the renderer does not accumulate scans, add points or invent solid surfaces. Display color and virtual observer movement aid interpretation.

The three target-view projections use measured calibration and 1/2/4 m vehicle-left offsets. They explain the geometric mechanism. Original inference target matrices and the scene-specific dense completion intermediate have not been recovered, so the film does not claim pixel identity with those original conditions or show a measured denoising process. Dense preprocessing is represented by the published paper example.

See [scene correspondence](../assets/geometry/main-result/README.md) and [Waymo attribution](../assets/geometry/NOTICE.md).

## What the model animation means

The full supplied source clip is encoded into video latents. These join the noisy target latents along the temporal dimension and use shared video self-attention without an extra frame-isolation mask. VAE encoding is a learned compression; the film makes no lossless-representation claim.

Full-video source conditioning follows ReCamMaster. GeoV2V combines this temporal context with complementary geometry controls: dense geometry for DiT blocks 1–15 and LiDAR geometry for blocks 16–30. Connections and moving pulses illustrate information access, not measured attention values or individual token correspondences. The diagram follows the layout and logic of the paper's architecture figure.

The comparison concerns single-frame RGB conditioning as a category. It does not assert that every previous video model uses one source image.

## Dynamic evidence

Moving vehicles and the rain example come from original research-result videos. The turn-signal montage uses four selected reference/output frames from the paper. Editorial boxes identify the lamp; no blinking frames are synthesized. Motion, lighting and optical-effect preservation are qualitative results in the paper, not a dedicated quantified dynamics benchmark.

## Production source and distribution

The local authoring archive retains the pinned Remotion implementation, measured-geometry renderer, frame-level layout audit and media preparation scripts. Raw measurements and production history are excluded from the public project page. Registered researchers can obtain Waymo data from its official access channel under the applicable dataset terms.

The public release is a self-contained static website with the finished film and scientific notes. No rendering environment or inference service is needed to play it.
