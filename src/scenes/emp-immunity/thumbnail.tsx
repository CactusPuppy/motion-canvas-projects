import {blur, Circle, Filter, Img, makeScene2D, Rect} from '@motion-canvas/2d';
import {Color, createRef, waitFor, waitUntil} from '@motion-canvas/core';

import BackgroundImage from "@/images/emp_immunity/thumbnail_base_01.png";

export default makeScene2D(function* (view) {
  view.add(<Img src={BackgroundImage} size={view.size()} />);
  view.add(<Rect
    size={view.size()}
    lineWidth={48}
    stroke={new Color("white").alpha(0.6)}/>)

  yield* waitFor(1);
});
