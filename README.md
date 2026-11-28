# skill-claude

Kumpulan skill pribadi untuk Claude Code. Repo ini adalah isi folder `~/.claude/skills/`.

| Skill | Isi |
|---|---|
| [`kumpulan-style-animasi`](kumpulan-style-animasi/) | Library style animasi: analisis gambar referensi → style tersimpan, karakter terkunci, storyboard, prompt, render MP4 berbasis kode + sound effect |

## Pasang di komputer lain
```bash
git clone https://github.com/Raynsar/skill-claude.git ~/.claude/skills
```
Update otomatis: hook `SessionStart` di `~/.claude/settings.json` menjalankan `git -C ~/.claude/skills pull --ff-only` setiap sesi Claude Code dimulai.
