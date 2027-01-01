# AngKorClient Web

A responsive, gold-themed download website for AngKorClient. It includes the launcher home screen in the hero, a tabbed preview with screenshots of the home screen, modpacks, and skin selector, installation information, and a Windows download button.

## Get the latest Windows installer

On page load, the website requests the latest published release from the public GitHub Releases API for `LeeXing00/AngKorClient`. It selects the release's AngKorClient `.exe` asset, preferring a setup or installer file, then updates the download buttons, version, and file size.

If GitHub's API cannot be reached or the release has no matching installer, download buttons open the latest GitHub release page so visitors can choose the file there.

To publish an update, create a GitHub release and attach the Windows installer as an `.exe` asset. Include `AngKorClient` in the asset filename. The website will use it automatically on the next page load; no website version or installer URL edits are needed.

## Preview locally

Install Node.js 20 or newer, then run:

```powershell
npm.cmd run dev
```

Open `http://localhost:3000`.

## Build

```powershell
npm.cmd run build
npm.cmd start
```

The generated static site is in `dist/`.

For Cloudflare Workers static asset hosting, run:

```powershell
npm.cmd run build:cloudflare
```

Upload the generated `dist-cloudflare/` folder. The website does not include an installer binary; it links directly to the latest GitHub release asset.
