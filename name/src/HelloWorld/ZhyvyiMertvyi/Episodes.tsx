// Міні-серіал «Живий за документами мертвий» — серії 1–3 (анімована версія).
import React from "react";
import { EpisodeRunner, totalOf } from "./EpisodeRunner";
import { EP1_CUES, EP2_CUES, EP3_CUES } from "./cues";
import { EP1_SHOTS } from "./ep1";
import { EP2_SHOTS } from "./ep2";
import { EP3_SHOTS } from "./ep3";

export const EP1_TOTAL = totalOf(EP1_SHOTS);
export const EP2_TOTAL = totalOf(EP2_SHOTS);
export const EP3_TOTAL = totalOf(EP3_SHOTS);

const T = "ЖИВИЙ ЗА ДОКУМЕНТАМИ МЕРТВИЙ";

export const ZMEpisode1: React.FC = () => (
  <EpisodeRunner ep={1} title={T} hook="МЕНЕ ПОХОВАЛИ|НА ПАПЕРІ" shots={EP1_SHOTS} cues={EP1_CUES} plateFrames={90} audio="audio/zm-mix-1.mp3" />
);
export const ZMEpisode2: React.FC = () => (
  <EpisodeRunner ep={2} title={T} hook="МЕРТВИЙ ПОБРАТИМ|НАПИСАВ МЕНІ" shots={EP2_SHOTS} cues={EP2_CUES} plateFrames={90} audio="audio/zm-mix-2.mp3" />
);
export const ZMEpisode3: React.FC = () => (
  <EpisodeRunner ep={3} title={T} hook="ВОНА ОТРИМУВАЛА ГРОШІ|ЗА ЙОГО СМЕРТЬ" shots={EP3_SHOTS} cues={EP3_CUES} plateFrames={90} audio="audio/zm-mix-3.mp3" />
);
