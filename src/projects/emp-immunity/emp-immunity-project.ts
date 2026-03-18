import { makeProject } from "@motion-canvas/core";

import part01 from "@src/scenes/emp-immunity/part01?scene";
import part02 from "@/src/scenes/emp-immunity/part02?scene";
import part03 from "@/src/scenes/emp-immunity/part03?scene";

import thumbnail from "@src/scenes/emp-immunity/thumbnail?scene";

import soundtrack from "@/audio/emp-immunity/final_audio_01.mp3";

export default makeProject({
  scenes: [part01, part02, part03, thumbnail],
  audio: soundtrack,
});
