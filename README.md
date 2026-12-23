# chrismestyle-anything

A [Claude Code](https://claude.com/claude-code) skill that gives any UI a Christmas look **only during the Christmas season**. The rest of the year the UI is unchanged.

- One date gate (`isChristmas()`), default window **Dec 1 – Dec 26**, easy to change.
- Festive styling is an overlay behind the gate, so the base theme is never edited.
- Test without changing the system date: `?christmas=1` / `?christmas=0`.
- Respects `prefers-reduced-motion`, keeps text contrast, never blocks clicks.
- Realistic snow for web pages ([snow.js](.claude/skills/chrismestyle-anything/snow.js), no dependencies): it piles up on buttons, the pointer digs through it, loose lumps tumble and spill, and a sideways sweep rolls a snowball. Console: `snow()`, `snow(99)`, `snow(-99)`.
- Works for web, and the same idea applies to Unity, Unreal, Monkey C and native UIs.

## Install

Copy the skill folder into your Claude Code skills directory.

Personal (all projects):

```sh
git clone https://github.com/GIAMAT13/chrismestyle-anything
cp -r chrismestyle-anything/.claude/skills/chrismestyle-anything ~/.claude/skills/
```

Windows (PowerShell):

```powershell
git clone https://github.com/GIAMAT13/chrismestyle-anything
Copy-Item -Recurse chrismestyle-anything\.claude\skills\chrismestyle-anything $env:USERPROFILE\.claude\skills\
```

Single project: copy the folder to `<your-project>/.claude/skills/` instead.

## Use

In Claude Code, inside your UI project:

```
/chrismestyle-anything
```

or ask for a "Christmas theme" / "holiday look". Claude adds the date gate and the festive overlay, then checks both states.

## Contributing

Issues and pull requests are welcome. Keep the skill short and keep the rule that the UI is identical outside the Christmas window.

## License

[MIT](LICENSE) © 2026 GIAMAT13
