import { Config } from '@remotion/cli/config';
// Use an installed Chrome when REMOTION_CHROME is set (e.g. /usr/bin/google-chrome);
// otherwise Remotion downloads its own headless shell.
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
Config.setVideoImageFormat('jpeg');
