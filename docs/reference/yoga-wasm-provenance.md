# Yoga WASM provenance

The file `node_modules/yoga-layout/dist/binaries/yoga-wasm-base64-esm.js` is the WebAssembly build that `yoga-layout@3.2.1` publishes. The plugin bundle copies that base64 string unchanged. This note records the recipe that produced the same bytes from the yoga source, and the hashes of that run.

No attestation exists for this package. A hash match shows that the npm WASM equals a build of v3.2.1 by this recipe. It says nothing about the publisher's machine.

## Result

- Package: `yoga-layout@3.2.1`
- npm integrity: `sha512-0LPOt3AxKqMdFBZA3HBAt/t/8vIKq7VaQYbuA8WxCgung+p9TVyKRYdpvCb80HcdTN2NkbIKbhNwKUfm3tQywQ==`
- Source: `https://github.com/facebook/yoga` commit `042f5013152eb81c1552dec945b88f7b95ca350f` (tag v3.2.1)
- `yoga-wasm-base64-esm.js` sha256, npm tarball and this build: `2cfeda49ae87f57bcd4a5fe433940edefc531a69bd0f83e32759fb5837df205c`

WASM sha256: 7ba9c9483c8c38a468e9aef4a95ed72fad8a43594be8e5123eb3bdb6479edf5b

The decoded WASM from the npm file and from this build are the same 71736 bytes, and both start with the WASM magic.

## Recipe

Trusted inputs are the base image `docker.io/library/ubuntu@sha256:b7521181b30c566b297c6b60a0a59124213353c05552c67c76285ffef2866486`, and the emsdk 3.1.28 toolchain binaries that the yoga build downloads itself.

The build ran in a rootless container. The toolchain image is a local build. Its digest, `sha256:fbc9fa6b7adb1c6b03d2e8d92049c4eb9f061c604a858c8f81c023a74f97a914`, identifies this run only. A rebuild gets a different digest. The reproduction check is the WASM sha256, not the image digest.

The image was built from that Ubuntu digest with this Containerfile:

```
FROM docker.io/library/ubuntu@sha256:b7521181b30c566b297c6b60a0a59124213353c05552c67c76285ffef2866486

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        xz-utils \
        python3 \
        python-is-python3 \
        git \
        cmake \
        ninja-build \
        build-essential \
        pkg-config \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL -o /tmp/node.tar.xz https://nodejs.org/dist/v20.20.2/node-v20.20.2-linux-x64.tar.xz \
    && echo "df770b2a6f130ed8627c9782c988fda9669fa23898329a61a871e32f965e007d  /tmp/node.tar.xz" | sha256sum -c - \
    && tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1 \
    && rm /tmp/node.tar.xz

RUN curl -fsSL -o /tmp/yarn.tgz https://github.com/yarnpkg/yarn/releases/download/v1.22.22/yarn-v1.22.22.tar.gz \
    && echo "88268464199d1611fcf73ce9c0a6c4d44c7d5363682720d8506f6508addf36a0  /tmp/yarn.tgz" | sha256sum -c - \
    && tar -xzf /tmp/yarn.tgz -C /opt \
    && ln -s /opt/yarn-v1.22.22/bin/yarn /usr/local/bin/yarn \
    && ln -s /opt/yarn-v1.22.22/bin/yarnpkg /usr/local/bin/yarnpkg \
    && rm /tmp/yarn.tgz

RUN useradd --create-home --uid 10000 --shell /bin/bash builder

USER 10000
WORKDIR /home/builder
```

That file installs these packages, without version pins and without an apt snapshot: ca-certificates, curl, xz-utils, python3, python-is-python3, git, cmake, ninja-build, build-essential, pkg-config. It also installs Node.js v20.20.2 (linux-x64 tarball, sha256 `df770b2a6f130ed8627c9782c988fda9669fa23898329a61a871e32f965e007d`) under `/usr/local`, Yarn 1.22.22 (sha256 `88268464199d1611fcf73ce9c0a6c4d44c7d5363682720d8506f6508addf36a0`) at `/opt/yarn-v1.22.22` with symlinks in `/usr/local/bin`, and a user with uid 10000.

The installed versions of those ten packages, read from this local image with `dpkg-query -W` (no network, as uid 10000, no build):

```
build-essential 12.10ubuntu1
ca-certificates 20261130ubuntu0.24.04.1
cmake 3.28.3-1build7
curl 8.5.0-2ubuntu10.16
git 1:2.43.0-1ubuntu7.5
ninja-build 1.11.1-2
pkg-config 1.8.1-2build1
python-is-python3 3.11.4-1
python3 3.12.3-0ubuntu2.1
xz-utils 5.6.1+really5.4.5-1ubuntu0.4
```

Apt-archive drift is a residual of the recipe. A later `apt-get install` of the same names on the same Ubuntu digest can resolve different noble-updates versions. python3, which runs emcc, is one of the ten.

The source path is an input to the bytes. The checkout of commit `042f5013152eb81c1552dec945b88f7b95ca350f` is placed at `/home/runner/work/yoga/yoga`, with `javascript/` directly beneath it. Two assert strings in the WASM embed this path, so a build in any other directory differs.

`/home/runner/work/yoga` is not in the image. chown is refused under `--cap-drop ALL`. uid 10000 created `/home/runner/work/yoga` itself. `/home` was put back to mode 755 before yarn ran. The ownership steps as run, before the source was extracted and before yarn, were:

1. As uid 0: `chmod 1777 /home`.
2. As uid 10000: `mkdir -p /home/runner/work/yoga`.
3. As uid 0: `chmod 755 /home`.

A stat as uid 10000 then printed:

```
0 0 755 /home
10000 10000 755 /home/runner
10000 10000 755 /home/runner/work
10000 10000 755 /home/runner/work/yoga
```

Inside the container, as uid 10000, with no added capability:

1. At `/home/runner/work/yoga/yoga`, run `yarn install --frozen-lockfile`.
2. At `/home/runner/work/yoga/yoga/javascript`, run `yarn prepack`.

`yarn prepack` is the package's own prepack script (`just prepack`). It installs emsdk 3.1.28, generates the ninja build with emcmake, and compiles it. This run installed emsdk release `releases-30b9e46ddcea66e91530559379089002d8b692cf-64bit`. The cmake that compiled the sources is 3.28.0 from `@yogalayout/cmake-bin` in the yarn lock (`node_modules/.bin/cmake`). Ninja is 1.11.1 from `ninja-binaries` in that same lock.

Versions printed in the container: Node v20.20.2, Yarn 1.22.22, Python 3.12.3, Git 2.43.0. The image also has CMake 3.28.3 on the default PATH. The prepack script does not use that binary.

Limits checked in the container before the build: memory max `6442450944` bytes (6g) and pids max `4096`. The run flags were `--user 10000`, `--cap-drop ALL`, `--security-opt no-new-privileges`, `--pids-limit 4096`, `--memory 6g`, `--http-proxy=false` and `--rm`. The network was `pasta:--no-map-gw,--map-guest-addr,none`. No host directory was mounted. The source went in as a tar archive and was extracted by uid 10000. The only file copied out was `javascript/dist/binaries/yoga-wasm-base64-esm.js`, a regular file under 4 MB.

During the build the container could still reach the local network. That is the remaining exposure of this run. A listener bound to the host loopback was not reachable from the container through the default gateway, `169.254.1.2` or `host.containers.internal`.

## Re-run

1. Build the image from the Containerfile above (the named Ubuntu digest, the Node tarball and the Yarn tarball). The toolchain image is a local build. Its digest identifies this run only, and a rebuild gets a different digest. Run the image you built. The reproduction check is the WASM sha256, not the image digest.
2. Fetch `yoga-layout@3.2.1` with `npm pack --ignore-scripts` and check the integrity above before unpacking.
3. Clone `https://github.com/facebook/yoga.git` and check that `HEAD` is `042f5013152eb81c1552dec945b88f7b95ca350f`. Place that tree at `/home/runner/work/yoga/yoga` inside the container. Create the directory the way this run did: as uid 0, `chmod 1777 /home`; as uid 10000, `mkdir -p /home/runner/work/yoga`; as uid 0, `chmod 755 /home` before yarn runs.
4. Run the two yarn commands above as uid 10000 with every capability dropped.
5. Decode the single base64 run that starts with `AGFzbQ` in `dist/binaries/yoga-wasm-base64-esm.js`. Its sha256 is the `WASM sha256:` line above.
