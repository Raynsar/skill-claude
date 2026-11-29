#!/bin/sh
# Gabungkan render v2.2 menjadi lembar ringkasan untuk ditinjau.
cd renders_v2.2 || exit 1
ffmpeg -y -loglevel error -i face_normal.png -i face_kaget.png -i face_curiga.png -i face_senang.png -i face_ngantuk.png -i full_shot_normal.png -filter_complex "hstack=inputs=6,scale=2400:-1" ../sheet_wajah.png
ffmpeg -y -loglevel error -i pose_angkat_tangan.png -i pose_berpikir.png -i pose_garuk_kepala.png -i pose_menunjuk.png -i pose_buka_catatan.png -filter_complex "hstack=inputs=5,scale=2000:-1" ../sheet_pose.png
ffmpeg -y -loglevel error -i lineup_4_varian.png -i cek_topi_atas.png -i cek_topi_samping.png -i siluet_v1_vs_v2.2.png -filter_complex "hstack=inputs=4,scale=2000:-1" ../sheet_lineup_topi_siluet.png
echo ok
