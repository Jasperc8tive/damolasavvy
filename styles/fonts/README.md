# Newsreader, cut down

`newsreader-latin.woff2` is Google Fonts' Latin file of Newsreader (Production Type, SIL Open Font License 1.1, https://github.com/productiontype/Newsreader), limited to the weights and sizes this site uses: weight 300 to 400, optical size 16 to 72. That takes it from 132 KB to 84 KB, and the headline is the first thing a visitor waits for.

To rebuild it, run `fontTools.varLib.instancer` on the Google Fonts file with `wght=300:400 opsz=16:72`.
