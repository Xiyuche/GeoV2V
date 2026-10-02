<div align="center">

# GeoV2V

### Change the view. Keep the dynamics.

**Geometry-Grounded Video Diffusion Model for Driving Scene Generation**<br>
ECCV 2026 · LNCS 17012 · pp. 656–673

[**Explore the project**](https://xiyuche.github.io/GeoV2V/) · [**Watch the film**](https://xiyuche.github.io/GeoV2V/film/) · [Paper](https://doi.org/10.1007/978-3-032-37044-0_36) · [Author manuscript](assets/papers/geov2v-author-manuscript.pdf) · [Supplement](assets/papers/supplementary.pdf)

<a href="https://xiyuche.github.io/GeoV2V/"><img src="assets/images/social-preview.jpg" alt="Change the view. Keep the dynamics. A matched source video and GeoV2V novel view." width="100%"></a>

Yuchen Xi* · Yuhan Guo* · Chenwei Hou · Zixu Liu · Jin Fang · Jason Liu · Ruigang Yang†<br>
Shanghai Jiao Tong University · Shanghai Pudong Development Bank<br>
<sub>* Equal contribution · † Corresponding author</sub>

</div>

A driving scene changes over time. **GeoV2V takes a full source video and synthesizes a new camera trajectory while preserving the scene's dynamics.** Source-video context carries motion and changing appearance; complementary LiDAR and depth-derived priors guide the new viewpoint.

- **A complete clip as context.** Source and target video latents share temporal attention, without an added frame-isolation mask. This source-conditioning scheme follows ReCamMaster; GeoV2V combines it with geometric control for driving scenes.
- **Two geometric controls.** A dense depth-derived prior guides the first 15 DiT blocks, while a separate LiDAR controller guides the last 15 blocks of the Wan 2.1 backbone.
- **Paired supervision across lanes.** Para4D supplies synchronized multi-view CARLA videos from seven lateral positions, including dynamic scenes.

## See it in motion

The [interactive project page](https://xiyuche.github.io/GeoV2V/) opens with the main research film. Immediately below it, an interactive comparison plays original source footage and generated outputs at **1, 2 and 4 m**, synchronized at **1.5×**. An animated image-formation explanation connects changing geometry, lighting and optical effects to full-video conditioning. All 19 original figure panels from the final paper and supplement are available, alongside labeled supplementary comparisons and all reported quantitative tables.

The 89-second [research film](https://xiyuche.github.io/GeoV2V/film/) follows persistent visual objects through complex image formation, full-video context, measured geometry, synchronized Para4D training pairs and the generation pipeline. Its opening comparison plays at 1.5×. The training pair expands into its original dense montage of three scenes across seven lateral offsets. English and Chinese subtitles, chapter navigation and a [1080p MP4](assets/video/geov2v-explainer.mp4) are included. See [production and scientific notes](film/production.md).

The [complete original supplementary video](assets/video/original-supplement.mp4) includes the five original video sources in a web-friendly encode. Separate clips expose Para4D's parallel trajectories, five viewing directions and full camera array. The [media inventory](docs/MEDIA-COVERAGE.md) maps each illustration and clip to its original source.

## Reported evidence

**Lowest FVD among the compared methods at all three tested real-world lane shifts.**

| Lateral shift | GeoV2V FVD ↓ | Best other method in the table |
| --- | ---: | ---: |
| 1 m | **159.00** | 212.56 · StreetGS |
| 2 m | **232.06** | 272.85 · StreetCrafter |
| 4 m | **328.69** | 369.64 · StreetCrafter |

Real-world shifted trajectories have no synchronized target-view ground truth; FVD is a distributional video metric. StreetCrafter has lower FID at 2 m and 4 m. On paired Para4D, GeoV2V has the lowest LPIPS at all three offsets; EmerNeRF has higher SSIM at 4 m. Turning-signal and optical-effect preservation are qualitative observations in the paper, rather than a dedicated quantitative benchmark.

The page also reproduces recorded-trajectory evaluation and component ablation, including metric direction, original row labels and the correct best values.

## Local preview

Double-click **preview.command** on macOS, or run:

```sh
python3 tools/preview.py
```

Open **http://127.0.0.1:8765/**. The static site uses local assets and no CDN, analytics or inference service. Another port can be selected with `--port 8770`.

To verify and export the public files:

```sh
python3 tools/check_release.py --archive ../GeoV2V-project-page.zip
```

Publication uses the reviewed static export; see [publishing instructions](docs/PUBLISHING.md).

## Materials and provenance

| Material | Location |
| --- | --- |
| Interactive page | `index.html`, `styles.css`, `app.js` |
| Film, subtitles and explanation | `film/` |
| Original research-result excerpts | `assets/video/` |
| Paper figures and vector sources | `assets/images/` |
| Author manuscript and supplement | `assets/papers/` |
| Original clip provenance and hashes | `assets/manifest.json` |
| Quantitative table provenance | `assets/quantitative-tables.json` |
| Citation | `CITATION.cff` |

This is the project-page repository. Model code, checkpoints and the complete Para4D dataset are not included. The local authoring checkout additionally retains animation source and production measurements; those files and its private Git history are excluded from the online export.

The film's source sequence was independently matched to the measured Waymo scene. Reconstructed projections explain the geometric mechanism; they are not claimed to be the original inference intermediates. See [scene correspondence](assets/geometry/main-result/README.md) and [data attribution](assets/geometry/NOTICE.md). Raw dataset copies are not distributed by this public website.

## Citation

```bibtex
@InProceedings{xi2026geov2v,
  author    = {Xi, Yuchen and Guo, Yuhan and Hou, Chenwei and
               Liu, Zixu and Fang, Jin and Liu, Jason and Yang, Ruigang},
  title     = {GeoV2V: Geometry-Grounded Video Diffusion Model
               for Driving Scene Generation},
  booktitle = {Computer Vision -- ECCV 2026},
  year      = {2026},
  series    = {Lecture Notes in Computer Science},
  volume    = {17012},
  pages     = {656--673},
  publisher = {Springer Nature Switzerland},
  doi       = {10.1007/978-3-032-37044-0_36}
}
```

The chapter is published under exclusive license to Springer Nature Switzerland AG. The linked PDF is an author manuscript. Research materials retain their applicable terms; this page does not grant a blanket code, dataset or Creative Commons license.

Contact: [yuchen.x@sjtu.edu.cn](mailto:yuchen.x@sjtu.edu.cn).
