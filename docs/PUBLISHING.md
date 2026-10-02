# Publish the approved static release

The public destination is **https://xiyuche.github.io/GeoV2V/**. GitHub Pages serves `main` at the repository root. The site requires no build service, CDN, account, or API key.

## Review locally

```sh
python3 tools/preview.py
python3 tools/check_release.py --archive ../GeoV2V-project-page.zip --report ../verification/public-release.json
```

The ZIP contains the public website, movie, subtitles, paper PDFs, result illustrations, attribution and metadata. It excludes raw Waymo scans, private implementation material, local production experiments, Git history, and the private arXiv handoff. Assets resolve relative to the site root, including when hosted under `/GeoV2V/`.

## Prepare the exact candidate

In the complete **local authoring checkout**, commit all reviewed changes, then run:

```sh
python3 tools/publish_reviewed.py --prepare
```

This creates `.site-release/public/`, an isolated Git checkout based on the current public `main`, containing exactly the same allowlisted files as the ZIP. `.site-release/prepared.json` records its commit, parent, export hash and file count. It does not push anything.

Review this export before approval. The production branch includes raw measurements for authoring; **do not push that branch to public main**. The publication helper deliberately creates a clean public commit, without the private production history.

## After final author approval

```sh
python3 tools/publish_reviewed.py --publish
```

The helper checks that the reviewed export and public main have not changed, verifies the Pages settings, and pushes the already-prepared commit with a normal fast-forward push. It never force-pushes. A changed candidate or destination requires a fresh review. Then inspect the Pages build and the live home page, film, PDF and mobile layout.

If publishing manually from the ZIP, upload only its extracted contents to the public website repository. Do not upload the surrounding local release folder or its Git history bundle.

## arXiv submission

The camera-ready source, compiled manuscript, abstract, author list, DOI and journal reference are in the separate private `../arxiv/` handoff. Its final approval sheet records the technical checks and the author/account steps still required at submission. No arXiv identifier is invented; add the actual announcement URL after one exists.

## Data attribution

Rendered research illustrations use a small excerpt from the Waymo Open Dataset. See [attribution](../assets/geometry/NOTICE.md) and [scene correspondence](../assets/geometry/main-result/README.md). Raw data distribution is governed by the [Waymo terms](https://waymo.com/open/terms/); it is not part of this online release.
