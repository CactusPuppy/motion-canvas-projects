import { makeProject } from "@motion-canvas/core";

import thumbnail from "../../scenes/wave-respawn/thumbnail?scene";
import waveRespawn_01 from "../../scenes/wave-respawn/wave-respawn_short?scene";
import waveRespawn_02 from "../../scenes/wave-respawn/wave-respawn_02?scene";

import voiceover from "../../../audio/wave-respawn/edited_voiceover.mp3";

import '../../global.css';

export default makeProject({
  scenes: [waveRespawn_01, waveRespawn_02, thumbnail],
  audio: voiceover,
});
