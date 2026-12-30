<p align="center">
  <img src="assets/banner.svg" alt="Tinydroid: an entire Android emulator in 50 MB of RAM" width="100%">
</p>

# Tinydroid, the fork of RedScope Technologies

This is a fork of [zhinea/tinydroid](https://github.com/zhinea/tinydroid), which runs Android 11 apps in one process, without a virtual machine. What it can do, how to get it and what it needs is in the [README of the project](https://github.com/zhinea/tinydroid#readme). If you only want to use Tinydroid, take it from there.

Here we keep what we find useful and the project does not want, or not yet. What fits both goes to the project first.

## What is different here

| Here | What the project said | What we made of it |
|---|---|---|
| Translations as JSON in `lang/` | [Text files stay the only source](https://github.com/zhinea/tinydroid/pull/100) | One source is right, so here it is JSON alone. `python3 tools/lang.py` loads the text files of the project and writes ours |
| `sqlite3.c` is not in the repository | not asked before | CMake fetches it from [sqlite.org](https://sqlite.org) and compares the checksum. In the repository it was 60 % of all lines |
| A website from the Markdown files, in `public/` | [Several hundred packages that nobody can check](https://github.com/zhinea/tinydroid/pull/92) | True. No package may run anything when it is installed, none is younger than a week, and the job that builds has no keys. The project makes [a website of its own](https://github.com/zhinea/tinydroid/pull/146), and that one is the official one |
| Read the Docs, and a check for broken links | [One more service to look after](https://github.com/zhinea/tinydroid/pull/90) | The check needs no service and runs with every change. The rest only waits, nothing is published there |
| `AGENTS.md`, and a `Taskfile.yml` | [A Makefile fits better](https://github.com/zhinea/tinydroid/pull/109), most people have `make` | True for the commands, so the Taskfile only calls the Makefile |
| Tools in fixed versions, with uv and bun | [It built on the Taskfile](https://github.com/zhinea/tinydroid/pull/126) | Optional here, too. The build does not need them |
| AppImage and Flatpak | [Too early without a window on Linux](https://github.com/zhinea/tinydroid/pull/103), and the AppImage contains libfuse (LGPL) | The window is there now, and both open it. The LGPL is allowed here for that one part, and its text comes with it |
| Docker Compose | not asked before | [How, and what does not work](docs/usage.md#in-a-container) |

What the project [does not accept](CONTRIBUTING.md#what-is-not-accepted) is not accepted here either. One device per computer, no automation of released apps, nothing that pretends to be Google.

## Building

As in [docs/building.md](docs/building.md). In addition it needs `cmake`, and the network once, for SQLite.

`main` follows the project, `development` has our changes. To take over what is new:

    git fetch https://github.com/zhinea/tinydroid main && git merge FETCH_HEAD
    git rm --cached --ignore-unmatch 'lang/*.txt' core/sqlite/sqlite3.c    # if git asks about them
    python3 tools/lang.py

## License

There are two, and the stricter one decides.

- **What we write is under the [Apache License 2.0](LICENSES/Apache-2.0.txt)**, all of it: here, and what we send to the project. These are the commits in this repository that are ours and not from the project.
- **Tinydroid itself is under the [PolyForm Noncommercial License 1.0.0](LICENSE)**, and it belongs to the Tinydroid Authors. As long as any of their code is in here, the whole can only be used as that license allows. Our part does not change that.

We are not lawyers and do not know that license very well, so we asked. This is [what the maintainer answered](https://github.com/zhinea/tinydroid/issues/71), in short:

- People and developers who work alone may use Tinydroid free of charge, also to make apps that they sell.
- Charities, schools and public research do not have to pay.
- A company needs a paid license, also if its app is free or it works on open source. So does whoever makes Tinydroid a part of another product.
- Tinydroid is not open source, because its license does not allow every use. The source code can be read by everybody.

That is a summary. What counts is [LICENSE](LICENSE), [NOTICE](NOTICE) and the [README of the project](https://github.com/zhinea/tinydroid#license). Paid licenses come from the project, not from us: [fadla@biome.id](mailto:fadla@biome.id).

What belongs to others, such as parts of Android, has licenses of its own, listed in [NOTICE](NOTICE).

Android is a trademark of Google LLC. Neither Tinydroid nor this fork has a connection with Google.
