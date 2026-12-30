#!/bin/bash
# Builds the fast renderer: bash build.sh OUT_DIR   (fast.py calls it by itself the first time; 5 s)
# Needs: apt-get install -y ispc libembree-dev patchelf g++
set -e; cd "$(dirname "$0")"; OUT=${1:?"where to?"}; mkdir -p "$OUT"
for q in ispc g++ patchelf; do command -v $q > /dev/null || { echo "missing: $q   (apt-get install -y ispc libembree-dev patchelf g++)"; exit 1; }; done
if grep -q avx512_fp16 /proc/cpuinfo; then T=avx512spr-x16; elif grep -q avx512dq /proc/cpuinfo; then T=avx512skx-x16; else T=avx2-i32x8; fi
python3 split.py fast3d.ispc "$OUT/fast3d_split.ispc"
ispc -O3 --target=$T --math-lib=fast --opt=fast-math --pic -I /usr/include "$OUT/fast3d_split.ispc" -o "$OUT/fast3d.o" -h "$OUT/fast3d_ispc.h" 2>&1 | grep -A3 Error && exit 1
# Blender brings its own Embree with the same name: ours gets another one, so that they do not mix
L=$(ls /usr/lib/x86_64-linux-gnu/libembree4.so.4* | head -1); cp "$L" "$OUT/libembree_fast.so"; patchelf --set-soname libembree_fast.so "$OUT/libembree_fast.so"
g++ -O3 -march=native -std=c++17 -shared -fPIC -I "$OUT" fast3d.cpp "$OUT/fast3d.o" -L "$OUT" -lembree_fast -ldl -Wl,-rpath,'$ORIGIN' -o "$OUT/part.so" && mv "$OUT/part.so" "$OUT/fast3d.so"
