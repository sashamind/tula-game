Исходные записи BigSoundBank, лицензия CC0

- [Footsteps, Shoe on Concrete](https://bigsoundbank.com/footsteps-shoe-on-concrete-s0514.html)
- [Fast Steps on Concrete](https://bigsoundbank.com/fast-steps-on-concrete-s1318.html)

Повторная нарезка из корня проекта через `python3 tools/steps.py 0514.wav 1318.wav` с установленным ffmpeg. Для улицы используется concrete.pcm, моно 24 кГц, signed 16-bit little-endian.

В зданиях используется indoor.pcm в том же формате. Из сгенерированной записи шагов по бетону взяты шесть шагов ходьбы и шесть бега по 6000 отсчётов каждый. К ударам добавлены короткие отражения помещения.
