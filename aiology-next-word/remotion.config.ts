import { Config } from '@remotion/cli/config';
import path from 'node:path';

// JPEG frames are fast; the encoder settings give a clean BT.709 master.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCodec('h264');
Config.setCrf(16);

// WORDS=videos/my-video.json puts that file's words into the films, in Studio and in renders (see templates/README.md)
if (process.env.WORDS) {
  Config.setCachingEnabled(false);
  Config.overrideWebpackConfig((c) => ({ ...c, module: { ...c.module, rules: [...(c.module?.rules ?? []), { test: /\.tsx?$/, include: path.join(process.cwd(), 'src', 'films'), enforce: 'pre', loader: path.join(process.cwd(), 'scripts', 'words.cjs') }] } }));
}
